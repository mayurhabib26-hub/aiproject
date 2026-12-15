export type ProductCategory =
  | 'Smartphones'
  | 'Laptops'
  | 'Audio'
  | 'Fashion'
  | 'Home & Living'
  | 'Beauty'
  | 'Sports'
  | 'Accessories';

export interface ReviewSentiment {
  positiveRatio: number;
  summary: string;
  topPraise: string[];
  topCritique: string[];
  reviewCount: number;
}

export interface ProductSpecs {
  processor?: string;
  memory?: string;
  storage?: string;
  display?: string;
  battery?: string;
  camera?: string;
  weight?: string;
  connectivity?: string;
  performanceScore: number; // 1 - 100 normalized for comparison
  batteryScore: number; // 1 - 100 normalized for comparison
  cameraScore?: number; // 1 - 100 normalized where applicable
  valueScore: number; // 1 - 100 normalized for comparison
  highlights: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  priceInr: number;
  originalPriceInr?: number;
  rating: number;
  reviewCount: number;
  image?: string;
  visualVariant:
    | 'laptop'
    | 'smartphone'
    | 'headphones'
    | 'smartwatch'
    | 'sneakers'
    | 'keyboard'
    | 'kettle'
    | 'lamp'
    | 'serum'
    | 'overshirt';
  shortSpec: string;
  description: string;
  tags: string[];
  collectionTags: Array<'For You' | 'Trending' | 'Best Value' | 'Budget Picks'>;
  specs: ProductSpecs;
  advantages: string[];
  disadvantages: string[];
  aiSummary: string;
  reviewSentiment: ReviewSentiment;
  externalUrl: string;
  retailerName: string;
  isSampleData: true;
}

export interface ExtractedRequirements {
  category?: ProductCategory | string | null;
  maxPriceInr?: number | null;
  minPriceInr?: number | null;
  useCase?: string | null;
  priorities: string[];
  keywords: string[];
  intentSummary: string;
}

export interface RecommendedProductItem {
  product: Product;
  matchScore: number;
  reason: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  requirements?: ExtractedRequirements;
  recommendations?: RecommendedProductItem[];
  followUpSuggestions?: string[];
  error?: string;
}

export interface FilterState {
  query: string;
  category: ProductCategory | 'All';
  brands: string[];
  maxPrice: number;
  minRating: number;
  sortBy: 'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'popularity';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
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

export interface CategoryInfo {
  name: ProductCategory;
  subtitle: string;
  itemCount: number;
  image?: string;
  visualVariant: Product['visualVariant'];
}
