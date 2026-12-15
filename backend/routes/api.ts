import { Router } from 'express';
import crypto from 'crypto';
import type { FilterState, ProductCategory } from '../../src/types';
import {
  buildDeterministicComparisonSummary,
  computeComparisonWinners,
  filterAndSortProducts,
} from '../../src/utils/catalogEngine';
import {
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  optionalAuth,
  requireAuth,
  setSessionCookie,
  verifyPassword,
  type AuthenticatedRequest,
} from '../middleware/auth';
import {
  createUser,
  findUserByEmail,
  getAllProducts,
  getProductById,
  getUserChatSessions,
  sanitizeUser,
  saveChatSession,
  updateUserState,
} from '../services/store';
import {
  GeminiServiceError,
  generateAiComparisonSummary,
  runShoppingAssistant,
} from '../services/geminiService';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'findora-ai' });
});

router.get('/products', async (req, res) => {
  const products = await getAllProducts();
  const query = typeof req.query.q === 'string' ? req.query.q : '';
  const category =
    typeof req.query.category === 'string' && req.query.category !== ''
      ? (req.query.category as ProductCategory | 'All')
      : 'All';
  const brands =
    typeof req.query.brands === 'string' && req.query.brands.trim() !== ''
      ? req.query.brands.split(',').map((b) => b.trim())
      : [];
  const maxPrice = Number(req.query.maxPrice ?? 0) || 0;
  const minRating = Number(req.query.minRating ?? 0) || 0;
  const sortBy = (typeof req.query.sortBy === 'string'
    ? req.query.sortBy
    : 'recommended') as FilterState['sortBy'];

  const results = filterAndSortProducts(products, {
    query,
    category,
    brands,
    maxPrice,
    minRating,
    sortBy,
  });

  res.json({ products: results, total: results.length });
});

router.get('/products/:id', async (req, res) => {
  const product = await getProductById(req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const all = await getAllProducts();
  const similar = all
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  res.json({ product, similar });
});

router.post('/products/compare', async (req, res) => {
  const ids = Array.isArray(req.body?.productIds)
    ? (req.body.productIds as unknown[]).filter((x): x is string => typeof x === 'string')
    : [];

  if (ids.length < 2 || ids.length > 4) {
    res.status(400).json({ error: 'Provide between 2 and 4 product IDs to compare.' });
    return;
  }

  const all = await getAllProducts();
  const items = ids
    .map((id) => all.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (items.length < 2) {
    res.status(404).json({ error: 'Matching products not found for comparison.' });
    return;
  }

  const winners = computeComparisonWinners(items);
  const deterministicSummary = buildDeterministicComparisonSummary(items);

  if (req.body?.useAi === true) {
    try {
      const aiComparison = await generateAiComparisonSummary(items);
      res.json({ items, winners, deterministicSummary, aiComparison });
      return;
    } catch (err) {
      if (err instanceof GeminiServiceError) {
        res.status(err.statusCode).json({
          error: err.message,
          items,
          winners,
          deterministicSummary,
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to generate AI comparison summary.',
        items,
        winners,
        deterministicSummary,
      });
      return;
    }
  }

  res.json({ items, winners, deterministicSummary });
});

router.post('/assistant/chat', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) {
    res.status(400).json({ error: 'Please describe what you are looking for.' });
    return;
  }

  const history = Array.isArray(req.body?.history)
    ? (req.body.history as Array<{ role: 'user' | 'assistant'; text: string }>)
    : [];
  const sessionId =
    typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
      ? req.body.sessionId.trim()
      : `chat_${crypto.randomUUID()}`;

  try {
    const catalog = await getAllProducts();
    const result = await runShoppingAssistant(message, history, catalog);

    if (req.user) {
      const nextHistory = Array.from(new Set([message, ...req.user.recentSearches])).slice(0, 12);
      await updateUserState(req.user.id, { recentSearches: nextHistory });
    }

    await saveChatSession({
      sessionId,
      userId: req.user?.id,
      title: message.slice(0, 60),
      updatedAt: new Date().toISOString(),
      messages: [
        ...history.map((h, i) => ({
          id: `h_${i}`,
          role: h.role,
          text: h.text,
          timestamp: new Date().toISOString(),
        })),
        {
          id: `u_${Date.now()}`,
          role: 'user',
          text: message,
          timestamp: new Date().toISOString(),
        },
        {
          id: `a_${Date.now() + 1}`,
          role: 'assistant',
          text: result.message,
          timestamp: new Date().toISOString(),
          requirements: result.requirements,
          recommendations: result.recommendations,
          followUpSuggestions: result.followUpSuggestions,
        },
      ],
    });

    res.json({
      sessionId,
      ...result,
    });
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Assistant request failed. Please try again.' });
  }
});

// Authentication routes
router.post('/auth/register', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!password || password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const record = await createUser(name, email, hashPassword(password));
  const token = createSessionToken(record.id);
  setSessionCookie(req, res, token);

  res.status(201).json({
    user: sanitizeUser(record),
    token,
  });
});

router.post('/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const record = await findUserByEmail(email);
  if (!record || !verifyPassword(password, record.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = createSessionToken(record.id);
  setSessionCookie(req, res, token);

  res.json({
    user: sanitizeUser(record),
    token,
  });
});

router.post('/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

router.get('/auth/me', optionalAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.json({ user: null });
    return;
  }
  const chats = await getUserChatSessions(req.user.id);
  res.json({ user: req.user, chatSessions: chats });
});

// User persistence routes
router.post('/user/saved', requireAuth, async (req: AuthenticatedRequest, res) => {
  const productId = typeof req.body?.productId === 'string' ? req.body.productId : '';
  if (!productId || !req.user) {
    res.status(400).json({ error: 'Product ID is required.' });
    return;
  }
  const exists = req.user.savedProductIds.includes(productId);
  const next = exists
    ? req.user.savedProductIds.filter((id) => id !== productId)
    : [productId, ...req.user.savedProductIds];

  const updated = await updateUserState(req.user.id, { savedProductIds: next });
  res.json({ user: updated ? sanitizeUser(updated) : req.user });
});

router.post('/user/compare', requireAuth, async (req: AuthenticatedRequest, res) => {
  const productIds = Array.isArray(req.body?.productIds)
    ? (req.body.productIds as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, 4)
    : [];
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const updated = await updateUserState(req.user.id, { compareProductIds: productIds });
  res.json({ user: updated ? sanitizeUser(updated) : req.user });
});

router.post('/user/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const search = typeof req.body?.search === 'string' ? req.body.search.trim() : '';
  const viewedProductId =
    typeof req.body?.viewedProductId === 'string' ? req.body.viewedProductId.trim() : '';

  const patch: Partial<{ recentSearches: string[]; recentlyViewedIds: string[] }> = {};
  if (search) {
    patch.recentSearches = Array.from(new Set([search, ...req.user.recentSearches])).slice(0, 12);
  }
  if (viewedProductId) {
    patch.recentlyViewedIds = Array.from(
      new Set([viewedProductId, ...req.user.recentlyViewedIds])
    ).slice(0, 10);
  }

  const updated = await updateUserState(req.user.id, patch);
  res.json({ user: updated ? sanitizeUser(updated) : req.user });
});

router.put('/user/preferences', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const preferredCategories = Array.isArray(req.body?.preferredCategories)
    ? (req.body.preferredCategories as ProductCategory[])
    : req.user.preferences.preferredCategories;
  const defaultBudgetMax =
    Number(req.body?.defaultBudgetMax) > 0
      ? Number(req.body.defaultBudgetMax)
      : req.user.preferences.defaultBudgetMax;
  const prioritizeValue =
    typeof req.body?.prioritizeValue === 'boolean'
      ? req.body.prioritizeValue
      : req.user.preferences.prioritizeValue;

  const updated = await updateUserState(req.user.id, {
    preferences: {
      preferredCategories,
      defaultBudgetMax,
      prioritizeValue,
    },
  });
  res.json({ user: updated ? sanitizeUser(updated) : req.user });
});

export default router;
