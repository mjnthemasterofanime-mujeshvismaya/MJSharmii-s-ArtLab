export type LanguageCode = 'en' | 'ta' | 'hi' | 'ja' | 'ko';
export type ThemeMode = 'dark' | 'light';
export type ProductStatus = 'draft' | 'published' | 'unavailable' | 'archived';
export type ProductAvailability = 'available' | 'limited' | 'unavailable';
export type MarketplaceType = 'storefront' | 'discovery';
export type LinkAvailability = 'available' | 'unavailable' | 'regional';

// Validation constants synchronized with firebase-blueprint.json & firestore.rules
export const ARTLAB_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  SLUG_MAX: 140,
  SLUG_PATTERN: /^[a-z0-9-]+$/,
  HTTPS_URL_PATTERN: /^https:\/\/.+/,
  TITLE_MAX: 140,
  SHORT_DESC_MAX: 280,
  FULL_DESC_MAX: 3000,
  URL_MAX: 800,
  IMAGE_MAX: 600,
  MAX_GALLERY: 10,
  MAX_COLORS: 10,
  MAX_TAGS: 20,
  MAX_SUBCATEGORIES: 30,
} as const;

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  displayOrder: number;
  subcategories: string[];
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ArtCollection {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  productCount: number;
  isFeatured: boolean;
  displayOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Marketplace {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  baseUrl: string;
  marketplaceType: MarketplaceType;
  isEnabled: boolean;
  description?: string;
  regionalNotes?: string;
  displayOrder: number;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  mainImage: string;
  galleryImages: string[];
  categoryId: string;
  categoryName: string;
  subcategory: string;
  artGenre: string;
  // Derived client-side list of artwork genres (parsed from comma-separated artGenre)
  artGenres?: string[];
  artStyle: string;
  colorPalette: string[];
  tags: string[];
  collectionId: string;
  collectionName: string;
  status: ProductStatus;
  availability: ProductAvailability;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  viewCount: number;
  clickCount: number;
  seoTitle?: string;
  seoDescription?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isBaselineOnly?: boolean;
  svgArtworkVariant?: string;
}

export interface ProductMarketplaceLink {
  id: string;
  productId: string;
  marketplaceId: string;
  marketplaceName: string;
  marketplaceType: MarketplaceType;
  productUrl: string;
  externalProductId?: string;
  availability: LinkAvailability;
  regionalAvailability?: string;
  displayPrice?: number;
  currency?: string;
  affiliateUrl?: string;
  isVisible: boolean;
  lastVerifiedAt?: unknown;
  updatedAt?: unknown;
}

export interface FavouriteItem {
  productId: string;
  userId: string;
  productTitle: string;
  productSlug: string;
  mainImage: string;
  categoryName: string;
  createdAt?: unknown;
}

export interface RecentlyViewedItem {
  productId: string;
  userId: string;
  productTitle: string;
  productSlug: string;
  mainImage: string;
  viewedAt?: unknown;
}

export interface OutboundClick {
  id: string;
  productId: string;
  productTitle: string;
  marketplaceId: string;
  marketplaceName: string;
  destinationUrl: string;
  platform: 'web' | 'android';
  clickedAt?: unknown;
}

export interface SiteSettings {
  id: string;
  heroHeadline: string;
  heroSupportingText: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImage?: string;
  announcementText?: string;
  announcementActive: boolean;
  aboutStory?: string;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt?: unknown;
}

export interface AdminActivityLog {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt?: unknown;
}
