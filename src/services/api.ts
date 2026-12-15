import type {
  ChatMessage,
  ExtractedRequirements,
  Product,
  ProductCategory,
  RecommendedProductItem,
  UserProfile,
} from '../types';

export interface AssistantApiResponse {
  sessionId: string;
  message: string;
  requirements: ExtractedRequirements;
  recommendations: RecommendedProductItem[];
  followUpSuggestions: string[];
}

export interface CompareApiResponse {
  items: Product[];
  winners: {
    lowestPriceId: string;
    highestRatingId: string;
    bestPerformanceId: string;
    bestBatteryId: string;
    bestValueId: string;
    bestCameraId: string | null;
  } | null;
  deterministicSummary: string;
  aiComparison?: {
    summary: string;
    bestOverallId: string;
    keyTakeaways: string[];
  };
  error?: string;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getProducts: (params?: URLSearchParams) => {
    const qs = params && params.toString() ? `?${params.toString()}` : '';
    return requestJson<{ products: Product[]; total: number }>(`/api/products${qs}`);
  },

  getProductById: (id: string) =>
    requestJson<{ product: Product; similar: Product[] }>(`/api/products/${encodeURIComponent(id)}`),

  compareProducts: (productIds: string[], useAi = false) =>
    requestJson<CompareApiResponse>('/api/products/compare', {
      method: 'POST',
      body: JSON.stringify({ productIds, useAi }),
    }),

  askAssistant: (
    message: string,
    history: Pick<ChatMessage, 'role' | 'text'>[],
    sessionId?: string,
    token?: string | null
  ) =>
    requestJson<AssistantApiResponse>(
      '/api/assistant/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message, history, sessionId }),
      },
      token
    ),

  register: (name: string, email: string, password: string) =>
    requestJson<{ user: UserProfile; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    requestJson<{ user: UserProfile; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getMe: (token?: string | null) =>
    requestJson<{ user: UserProfile | null }>('/api/auth/me', {}, token),

  toggleSaved: (productId: string, token?: string | null) =>
    requestJson<{ user: UserProfile }>(
      '/api/user/saved',
      { method: 'POST', body: JSON.stringify({ productId }) },
      token
    ),

  syncCompare: (productIds: string[], token?: string | null) =>
    requestJson<{ user: UserProfile }>(
      '/api/user/compare',
      { method: 'POST', body: JSON.stringify({ productIds }) },
      token
    ),

  recordHistory: (
    payload: { search?: string; viewedProductId?: string },
    token?: string | null
  ) =>
    requestJson<{ user: UserProfile }>(
      '/api/user/history',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updatePreferences: (
    prefs: {
      preferredCategories: ProductCategory[];
      defaultBudgetMax: number;
      prioritizeValue: boolean;
    },
    token?: string | null
  ) =>
    requestJson<{ user: UserProfile }>(
      '/api/user/preferences',
      { method: 'PUT', body: JSON.stringify(prefs) },
      token
    ),
};
