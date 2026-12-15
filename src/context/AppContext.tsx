import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { api } from '../services/api';
import type { Product, ProductCategory, UserProfile } from '../types';

interface GuestState {
  savedProductIds: string[];
  compareProductIds: string[];
  recentSearches: string[];
  recentlyViewedIds: string[];
  preferences: {
    preferredCategories: ProductCategory[];
    defaultBudgetMax: number;
    prioritizeValue: boolean;
  };
}

const DEFAULT_GUEST: GuestState = {
  savedProductIds: ['lp-zenbook-14', 'au-quietstudio-sand'],
  compareProductIds: [],
  recentSearches: ['A laptop under ₹60,000 for programming', 'Best smartphone under ₹25,000'],
  recentlyViewedIds: ['lp-zenbook-14', 'sp-nordvision-neo4'],
  preferences: {
    preferredCategories: ['Laptops', 'Smartphones', 'Audio'],
    defaultBudgetMax: 60000,
    prioritizeValue: true,
  },
};

const GUEST_STORAGE_KEY = 'findora_guest_workspace_v1';

function loadGuestState(): GuestState {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return DEFAULT_GUEST;
    const parsed = JSON.parse(raw) as Partial<GuestState>;
    return {
      savedProductIds: Array.isArray(parsed.savedProductIds) ? parsed.savedProductIds : DEFAULT_GUEST.savedProductIds,
      compareProductIds: Array.isArray(parsed.compareProductIds) ? parsed.compareProductIds : DEFAULT_GUEST.compareProductIds,
      recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : DEFAULT_GUEST.recentSearches,
      recentlyViewedIds: Array.isArray(parsed.recentlyViewedIds) ? parsed.recentlyViewedIds : DEFAULT_GUEST.recentlyViewedIds,
      preferences: parsed.preferences ?? DEFAULT_GUEST.preferences,
    };
  } catch {
    return DEFAULT_GUEST;
  }
}

interface AppContextValue {
  products: Product[];
  user: UserProfile | null;
  authLoading: boolean;
  savedProductIds: string[];
  compareProductIds: string[];
  recentSearches: string[];
  recentlyViewedIds: string[];
  preferences: GuestState['preferences'];
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  toggleSaveProduct: (productId: string) => Promise<void>;
  toggleCompareProduct: (productId: string) => Promise<void>;
  removeCompareProduct: (productId: string) => Promise<void>;
  clearCompareProducts: () => Promise<void>;
  recordSearch: (query: string) => Promise<void>;
  recordProductView: (productId: string) => Promise<void>;
  updatePreferences: (prefs: GuestState['preferences']) => Promise<void>;
  signInWithSession: (user: UserProfile, token: string) => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [guestState, setGuestState] = useState<GuestState>(loadGuestState);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guestState));
    } catch {
      // ignore storage quota errors
    }
  }, [guestState]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getProducts().catch(() => ({ products: PRODUCTS, total: PRODUCTS.length })),
      api.getMe().catch(() => ({ user: null })),
    ]).then(([catalogRes, authRes]) => {
      if (!active) return;
      if (catalogRes.products.length > 0) {
        setProducts(catalogRes.products);
      }
      setUser(authRes.user);
      setAuthLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const savedProductIds = user ? user.savedProductIds : guestState.savedProductIds;
  const compareProductIds = user ? user.compareProductIds : guestState.compareProductIds;
  const recentSearches = user ? user.recentSearches : guestState.recentSearches;
  const recentlyViewedIds = user ? user.recentlyViewedIds : guestState.recentlyViewedIds;
  const preferences = user ? user.preferences : guestState.preferences;

  const toggleSaveProduct = useCallback(
    async (productId: string) => {
      const product = products.find((p) => p.id === productId);
      const isSaved = savedProductIds.includes(productId);
      if (user) {
        try {
          const res = await api.toggleSaved(productId, authToken);
          setUser(res.user);
        } catch {
          showToast('Could not update saved items right now.');
          return;
        }
      } else {
        setGuestState((prev) => ({
          ...prev,
          savedProductIds: isSaved
            ? prev.savedProductIds.filter((id) => id !== productId)
            : [productId, ...prev.savedProductIds],
        }));
      }
      showToast(
        isSaved
          ? `Removed ${product?.name ?? 'product'} from saved`
          : `Saved ${product?.name ?? 'product'} to your list`
      );
    },
    [authToken, products, savedProductIds, showToast, user]
  );

  const toggleCompareProduct = useCallback(
    async (productId: string) => {
      const product = products.find((p) => p.id === productId);
      const exists = compareProductIds.includes(productId);
      if (!exists && compareProductIds.length >= 4) {
        showToast('You can compare up to 4 products at once.');
        return;
      }
      const nextIds = exists
        ? compareProductIds.filter((id) => id !== productId)
        : [...compareProductIds, productId];

      if (user) {
        try {
          const res = await api.syncCompare(nextIds, authToken);
          setUser(res.user);
        } catch {
          showToast('Could not update comparison list.');
          return;
        }
      } else {
        setGuestState((prev) => ({ ...prev, compareProductIds: nextIds }));
      }
      showToast(
        exists
          ? `Removed ${product?.name ?? 'product'} from comparison`
          : `Added ${product?.name ?? 'product'} to compare (${nextIds.length}/4)`
      );
    },
    [authToken, compareProductIds, products, showToast, user]
  );

  const removeCompareProduct = useCallback(
    async (productId: string) => {
      const nextIds = compareProductIds.filter((id) => id !== productId);
      if (user) {
        const res = await api.syncCompare(nextIds, authToken).catch(() => null);
        if (res) setUser(res.user);
      } else {
        setGuestState((prev) => ({ ...prev, compareProductIds: nextIds }));
      }
    },
    [authToken, compareProductIds, user]
  );

  const clearCompareProducts = useCallback(async () => {
    if (user) {
      const res = await api.syncCompare([], authToken).catch(() => null);
      if (res) setUser(res.user);
    } else {
      setGuestState((prev) => ({ ...prev, compareProductIds: [] }));
    }
  }, [authToken, user]);

  const recordSearch = useCallback(
    async (query: string) => {
      const clean = query.trim();
      if (!clean) return;
      if (user) {
        const res = await api.recordHistory({ search: clean }, authToken).catch(() => null);
        if (res) setUser(res.user);
      } else {
        setGuestState((prev) => ({
          ...prev,
          recentSearches: Array.from(new Set([clean, ...prev.recentSearches])).slice(0, 12),
        }));
      }
    },
    [authToken, user]
  );

  const recordProductView = useCallback(
    async (productId: string) => {
      if (user) {
        const res = await api.recordHistory({ viewedProductId: productId }, authToken).catch(() => null);
        if (res) setUser(res.user);
      } else {
        setGuestState((prev) => ({
          ...prev,
          recentlyViewedIds: Array.from(new Set([productId, ...prev.recentlyViewedIds])).slice(0, 10),
        }));
      }
    },
    [authToken, user]
  );

  const updatePreferences = useCallback(
    async (prefs: GuestState['preferences']) => {
      if (user) {
        const res = await api.updatePreferences(prefs, authToken);
        setUser(res.user);
      } else {
        setGuestState((prev) => ({ ...prev, preferences: prefs }));
      }
      showToast('Shopping preferences updated');
    },
    [authToken, showToast, user]
  );

  const signInWithSession = useCallback((nextUser: UserProfile, token: string) => {
    setUser(nextUser);
    setAuthToken(token);
  }, []);

  const signOut = useCallback(async () => {
    await api.logout().catch(() => null);
    setUser(null);
    setAuthToken(null);
    showToast('Signed out');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        products,
        user,
        authLoading,
        savedProductIds,
        compareProductIds,
        recentSearches,
        recentlyViewedIds,
        preferences,
        commandOpen,
        setCommandOpen,
        toastMessage,
        showToast,
        toggleSaveProduct,
        toggleCompareProduct,
        removeCompareProduct,
        clearCompareProducts,
        recordSearch,
        recordProductView,
        updatePreferences,
        signInWithSession,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
