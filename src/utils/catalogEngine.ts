import type {
  ExtractedRequirements,
  FilterState,
  Product,
  RecommendedProductItem,
} from '../types';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState
): Product[] {
  const query = filters.query.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (filters.category !== 'All' && p.category !== filters.category) {
      return false;
    }
    if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) {
      return false;
    }
    if (filters.maxPrice > 0 && p.priceInr > filters.maxPrice) {
      return false;
    }
    if (filters.minRating > 0 && p.rating < filters.minRating) {
      return false;
    }
    if (query.length > 0) {
      const searchable = [
        p.name,
        p.brand,
        p.category,
        p.shortSpec,
        p.description,
        ...p.tags,
      ]
        .join(' ')
        .toLowerCase();
      const tokens = query.split(/\s+/).filter(Boolean);
      const matchesAll = tokens.every((t) => searchable.includes(t));
      if (!matchesAll) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.priceInr - b.priceInr);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.priceInr - a.priceInr);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'popularity':
      sorted.sort((a, b) => b.reviewCount - a.reviewCount);
      break;
    case 'recommended':
    default:
      sorted.sort(
        (a, b) =>
          b.specs.valueScore +
          b.rating * 10 -
          (a.specs.valueScore + a.rating * 10)
      );
      break;
  }

  return sorted;
}

export function extractHeuristicRequirements(
  prompt: string
): ExtractedRequirements {
  const lower = prompt.toLowerCase();

  let category: string | null = null;
  if (/(laptop|notebook|macbook|coding|programming|college|developer)/.test(lower)) {
    category = 'Laptops';
  } else if (/(phone|smartphone|mobile|5g|pixel|iphone|oneplus)/.test(lower)) {
    category = 'Smartphones';
  } else if (/(headphone|earphone|anc|audio|music|noise)/.test(lower)) {
    category = 'Audio';
  } else if (/(watch|smartwatch|wearable|fitness tracker|garmin)/.test(lower)) {
    category = 'Sports';
  } else if (/(shoe|sneaker|running|footwear|jogging)/.test(lower)) {
    category = 'Sports';
  } else if (/(keyboard|mechanical|accessory)/.test(lower)) {
    category = 'Accessories';
  } else if (/(kettle|lamp|coffee|desk|home|living)/.test(lower)) {
    category = 'Home & Living';
  } else if (/(serum|skin|beauty|cream|face)/.test(lower)) {
    category = 'Beauty';
  } else if (/(shirt|overshirt|fashion|clothing|jacket|wear)/.test(lower)) {
    category = 'Fashion';
  }

  let maxPriceInr: number | null = null;
  const priceMatch = lower.match(
    /(?:under|below|max|within|less than|around|budget|rs\.?|inr|₹)\s*₹?\s*([\d,]+)\s*(k)?/
  );
  if (priceMatch) {
    const raw = Number(priceMatch[1].replace(/,/g, ''));
    if (!Number.isNaN(raw) && raw > 0) {
      maxPriceInr = priceMatch[2] === 'k' ? raw * 1000 : raw;
    }
  } else {
    const standaloneK = lower.match(/\b(\d+)\s*k\b/);
    if (standaloneK) {
      maxPriceInr = Number(standaloneK[1]) * 1000;
    }
  }

  const priorities: string[] = [];
  if (/(camera|photo|portrait|video)/.test(lower)) priorities.push('camera');
  if (/(battery|endurance|long|hours)/.test(lower)) priorities.push('battery');
  if (/(travel|flight|commute|comfort|lightweight)/.test(lower)) priorities.push('comfort & portability');
  if (/(programming|coding|college|developer|work)/.test(lower)) priorities.push('productivity & memory');
  if (/(value|cheap|budget|affordable|cheaper)/.test(lower)) priorities.push('value for money');
  if (/(fitness|run|gps|sport)/.test(lower)) priorities.push('fitness tracking');

  const stopWords = new Set([
    'a', 'an', 'the', 'for', 'with', 'under', 'below', 'find', 'me', 'best',
    'good', 'recommend', 'show', 'i', 'want', 'need', 'looking', 'to', 'in',
    'and', 'or', 'of', 'my', 'is', 'are', 'on', 'rs', 'inr', 'budget',
  ]);
  const keywords = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  return {
    category,
    maxPriceInr,
    minPriceInr: null,
    useCase: priorities[0] ?? null,
    priorities,
    keywords,
    intentSummary: prompt.trim(),
  };
}

export function rankProductsForRequirements(
  products: Product[],
  req: ExtractedRequirements,
  limit = 4
): RecommendedProductItem[] {
  const scored = products.map((product) => {
    let score = 55;
    const reasons: string[] = [];

    if (req.category) {
      const catLower = req.category.toLowerCase();
      if (product.category.toLowerCase() === catLower) {
        score += 22;
      } else if (
        (catLower === 'sports' && product.tags.includes('smartwatch')) ||
        (catLower === 'accessories' && product.tags.includes('smartwatch'))
      ) {
        score += 16;
      } else {
        score -= 28;
      }
    }

    if (req.maxPriceInr && req.maxPriceInr > 0) {
      if (product.priceInr <= req.maxPriceInr) {
        score += 14;
        const headroom = (req.maxPriceInr - product.priceInr) / req.maxPriceInr;
        if (headroom >= 0.05 && headroom <= 0.35) {
          score += 4;
        }
        reasons.push(`fits cleanly within your ₹${req.maxPriceInr.toLocaleString('en-IN')} budget`);
      } else {
        const overRatio = (product.priceInr - req.maxPriceInr) / req.maxPriceInr;
        score -= Math.min(35, Math.round(overRatio * 55));
      }
    }

    const haystack = [
      product.name,
      product.brand,
      product.category,
      product.shortSpec,
      product.description,
      ...product.tags,
      ...product.advantages,
    ]
      .join(' ')
      .toLowerCase();

    let keywordHits = 0;
    for (const kw of req.keywords) {
      if (haystack.includes(kw)) {
        keywordHits += 1;
      }
    }
    score += Math.min(18, keywordHits * 6);

    if (req.priorities.includes('camera') && (product.specs.cameraScore ?? 0) >= 85) {
      score += 8;
      reasons.push('delivers strong camera optics');
    }
    if (req.priorities.includes('battery') && product.specs.batteryScore >= 88) {
      score += 7;
      reasons.push('offers dependable multi-hour battery life');
    }
    if (req.priorities.includes('value for money') && product.specs.valueScore >= 90) {
      score += 7;
      reasons.push('leads on value-to-spec ratio');
    }

    score += Math.round((product.rating - 4.0) * 5);

    const clamped = Math.max(42, Math.min(98, Math.round(score)));
    const reasonText =
      reasons.length > 0
        ? `${product.aiSummary} Specifically, it ${reasons.join(' and ')}.`
        : product.aiSummary;

    return {
      product,
      matchScore: clamped,
      reason: reasonText,
    };
  });

  return scored
    .sort((a, b) => b.matchScore - a.matchScore || b.product.rating - a.product.rating)
    .slice(0, limit);
}

export interface ComparisonWinnerMap {
  lowestPriceId: string;
  highestRatingId: string;
  bestPerformanceId: string;
  bestBatteryId: string;
  bestValueId: string;
  bestCameraId: string | null;
}

export function computeComparisonWinners(
  items: Product[]
): ComparisonWinnerMap | null {
  if (items.length === 0) return null;

  const lowestPrice = [...items].sort((a, b) => a.priceInr - b.priceInr)[0];
  const highestRating = [...items].sort((a, b) => b.rating - a.rating)[0];
  const bestPerformance = [...items].sort(
    (a, b) => b.specs.performanceScore - a.specs.performanceScore
  )[0];
  const bestBattery = [...items].sort(
    (a, b) => b.specs.batteryScore - a.specs.batteryScore
  )[0];
  const bestValue = [...items].sort(
    (a, b) => b.specs.valueScore - a.specs.valueScore
  )[0];

  const withCamera = items.filter((p) => typeof p.specs.cameraScore === 'number');
  const bestCamera =
    withCamera.length > 0
      ? [...withCamera].sort(
          (a, b) => (b.specs.cameraScore ?? 0) - (a.specs.cameraScore ?? 0)
        )[0].id
      : null;

  return {
    lowestPriceId: lowestPrice.id,
    highestRatingId: highestRating.id,
    bestPerformanceId: bestPerformance.id,
    bestBatteryId: bestBattery.id,
    bestValueId: bestValue.id,
    bestCameraId: bestCamera,
  };
}

export function buildDeterministicComparisonSummary(items: Product[]): string {
  if (items.length < 2) {
    return 'Select at least two products to generate a side-by-side comparison.';
  }
  const winners = computeComparisonWinners(items);
  if (!winners) return '';

  const bestPrice = items.find((p) => p.id === winners.lowestPriceId)!;
  const bestValue = items.find((p) => p.id === winners.bestValueId)!;
  const bestPerf = items.find((p) => p.id === winners.bestPerformanceId)!;
  const bestBat = items.find((p) => p.id === winners.bestBatteryId)!;

  return `${bestPerf.name} leads in raw performance (${bestPerf.specs.performanceScore}/100), while ${bestBat.name} offers the strongest endurance (${bestBat.specs.batteryScore}/100). If budget efficiency is your priority, ${bestPrice.name} at ${formatInr(bestPrice.priceInr)} stands out—with ${bestValue.name} scoring highest overall for value (${bestValue.specs.valueScore}/100).`;
}
