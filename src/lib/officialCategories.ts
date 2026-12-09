import { Category, Product } from '../types/artlab';

export type OfficialCategoryId =
  | 'clothing'
  | 'stickers'
  | 'phone-cases'
  | 'wall-art'
  | 'home-living'
  | 'kids-babies'
  | 'accessories'
  | 'stationery-office'
  | 'gifts';

export interface OfficialCategoryDefinition extends Category {
  id: OfficialCategoryId;
  iconKey:
    | 'Shirt'
    | 'Sticker'
    | 'Smartphone'
    | 'Image'
    | 'House'
    | 'Baby'
    | 'Gem'
    | 'NotebookPen'
    | 'Gift';
}

// 7 Official Types of Art (Distinct from the 9 Product Categories & Subcategories)
export const OFFICIAL_ARTWORK_GENRES = [
  'Fantasy & Mythology',
  'Anime & Cartoon',
  'Nature & Wildlife',
  'Travel & Culture',
  'Cute & Kawaii',
  'Minimalist Art',
  'Typography',
] as const;

export type OfficialArtworkGenre = (typeof OFFICIAL_ARTWORK_GENRES)[number];

const ART_TYPE_ALIAS_MAP: Record<string, OfficialArtworkGenre> = {
  fantasy: 'Fantasy & Mythology',
  'fantasy & mythology': 'Fantasy & Mythology',
  'fantasy and mythology': 'Fantasy & Mythology',
  mythology: 'Fantasy & Mythology',
  anime: 'Anime & Cartoon',
  cartoon: 'Anime & Cartoon',
  'anime & cartoon': 'Anime & Cartoon',
  'anime and cartoon': 'Anime & Cartoon',
  nature: 'Nature & Wildlife',
  wildlife: 'Nature & Wildlife',
  'nature & wildlife': 'Nature & Wildlife',
  'nature and wildlife': 'Nature & Wildlife',
  culture: 'Travel & Culture',
  travel: 'Travel & Culture',
  'travel & culture': 'Travel & Culture',
  'travel and culture': 'Travel & Culture',
  kawaii: 'Cute & Kawaii',
  cute: 'Cute & Kawaii',
  'cute & kawaii': 'Cute & Kawaii',
  'cute and kawaii': 'Cute & Kawaii',
  minimalist: 'Minimalist Art',
  'minimalist art': 'Minimalist Art',
  typography: 'Typography',
};

export function normalizeArtTypeLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const mapped = ART_TYPE_ALIAS_MAP[trimmed.toLowerCase()];
  return mapped || trimmed;
}

export function parseProductGenres(artGenre?: string, artGenres?: string[]): string[] {
  const rawList =
    Array.isArray(artGenres) && artGenres.length > 0
      ? artGenres
      : artGenre
      ? artGenre.split(/[,|]+/)
      : [];

  const normalized = rawList
    .map((g) => normalizeArtTypeLabel(g))
    .filter((g) => g && g.toLowerCase() !== 'original artworks');

  return Array.from(new Set(normalized));
}

export function serializeProductGenres(genres: string[]): string {
  const unique = Array.from(
    new Set(
      genres
        .map((g) => normalizeArtTypeLabel(g))
        .filter((g) => g && g.toLowerCase() !== 'original artworks')
    )
  );
  let out = '';
  for (const item of unique) {
    const candidate = out ? `${out}, ${item}` : item;
    if (candidate.length <= 100) {
      out = candidate;
    }
  }
  return out;
}

export const OFFICIAL_NINE_CATEGORIES: OfficialCategoryDefinition[] = [
  {
    id: 'clothing',
    name: 'Clothing',
    slug: 'clothing',
    description:
      'T-shirts, hoodies & sweatshirts, hats, socks, dresses, and tank tops featuring original studio art.',
    displayOrder: 1,
    subcategories: [
      'T-Shirts',
      'Hoodies & Sweatshirts',
      'Hats',
      'Socks',
      'Dresses',
      'Tank Tops',
    ],
    isActive: true,
    iconKey: 'Shirt',
  },
  {
    id: 'stickers',
    name: 'Stickers',
    slug: 'stickers',
    description:
      'Holographic, funny, car, bumper, water bottle, cool, anime, laptop, magnet, and custom die-cut stickers.',
    displayOrder: 2,
    subcategories: [
      'Holographic Stickers',
      'Funny Stickers',
      'Car Stickers',
      'Bumper Stickers',
      'Water Bottle Stickers',
      'Cool Stickers',
      'Anime Stickers',
      'Laptop Stickers',
      'Magnets',
      'Custom Stickers',
    ],
    isActive: true,
    iconKey: 'Sticker',
  },
  {
    id: 'phone-cases',
    name: 'Phone Cases',
    slug: 'phone-cases',
    description:
      'Protective iPhone Cases and Samsung Galaxy cases crafted with enduring studio artwork.',
    displayOrder: 3,
    subcategories: ['iPhone Cases', 'Samsung Galaxy'],
    isActive: true,
    iconKey: 'Smartphone',
  },
  {
    id: 'wall-art',
    name: 'Wall Art',
    slug: 'wall-art',
    description:
      'Gallery posters, photographic prints, fine art prints, tapestries, canvas prints, and framed prints.',
    displayOrder: 4,
    subcategories: [
      'Posters',
      'Photographic Prints',
      'Art Prints',
      'Tapestries',
      'Canvas Prints',
      'Framed Prints',
    ],
    isActive: true,
    iconKey: 'Image',
  },
  {
    id: 'home-living',
    name: 'Home & Living',
    slug: 'home-living',
    description:
      'Ceramic mugs, throw pillows, throw blankets, tapestries, magnets, aprons, coasters, jigsaw puzzles, and acrylic blocks.',
    displayOrder: 5,
    subcategories: [
      'Mugs',
      'Throw Pillows',
      'Throw Blankets',
      'Tapestries',
      'Magnets',
      'Aprons',
      'Coasters',
      'Jigsaw Puzzles',
      'Acrylic Blocks',
    ],
    isActive: true,
    iconKey: 'House',
  },
  {
    id: 'kids-babies',
    name: 'Kids & Babies',
    slug: 'kids-babies',
    description:
      'Playful Kids T-Shirts, soft Baby One-Pieces, and cozy Kids Pullover Hoodies.',
    displayOrder: 6,
    subcategories: ['Kids T-Shirts', 'Baby One-Pieces', 'Kids Pullover Hoodies'],
    isActive: true,
    iconKey: 'Baby',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    slug: 'accessories',
    description:
      'Everyday hats, socks, enamel pins, tech accessories, tote bags, and zipper pouches.',
    displayOrder: 7,
    subcategories: [
      'Hats',
      'Socks',
      'Pins',
      'Tech Accessories',
      'Tote Bags',
      'Zipper Pouches',
    ],
    isActive: true,
    iconKey: 'Gem',
  },
  {
    id: 'stationery-office',
    name: 'Stationery & Office',
    slug: 'stationery-office',
    description:
      'Illustrated greeting cards, spiral notebooks, mouse pads & desk mats, postcards, and hardcover journals.',
    displayOrder: 8,
    subcategories: [
      'Greeting Cards',
      'Spiral Notebooks',
      'Mouse Pads & Desk Mats',
      'Postcards',
      'Hardcover Journals',
    ],
    isActive: true,
    iconKey: 'NotebookPen',
  },
  {
    id: 'gifts',
    name: 'Gifts',
    slug: 'gifts',
    description:
      'Gift cards, gifts by budget, gifts for her & him, kids, #1 fans, book lovers, gamers, indoorsy & outdoorsy types.',
    displayOrder: 9,
    subcategories: [
      'Gift Cards',
      'Gifts by Budget',
      'Gifts for Her',
      'Gifts for Him',
      'Gifts for Kids',
      'Gifts for the #1 Fan',
      'Best-Selling Gifts',
      'Gifts for Outdoorsy Types',
      'Gifts for Indoorsy Types',
      'Gifts for Book Lovers',
      'Gifts for Gamers',
    ],
    isActive: true,
    iconKey: 'Gift',
  },
];

export const OFFICIAL_CORE_CATEGORIES = OFFICIAL_NINE_CATEGORIES;

export const OFFICIAL_CATEGORY_IDS = new Set<string>(
  OFFICIAL_NINE_CATEGORIES.map((c) => c.id)
);

const LEGACY_STARTER_SUBCATEGORIES = new Set<string>([
  'Oversized T-Shirts',
  'Hoodies',
  'Sweatshirts',
  'Cute Stickers',
  'Kawaii Stickers',
  'Animal Stickers',
  'Dinosaur Stickers',
  'Food Stickers',
  'Fantasy Stickers',
  'Aesthetic Stickers',
  'Nature Stickers',
  'Animal Designs',
  'Cute Designs',
  'Aesthetic Designs',
  'Fantasy Designs',
  'Minimalist Designs',
  'Canvas Art',
  'Illustrations',
  'Typography Art',
  'Fantasy Art',
  'Pillows',
  'Blankets',
  'Home Décor',
  'Kitchen Accessories',
  'Cute Illustrations',
  'Baby-Themed Designs',
  "Kids' Apparel",
  'Nursery Artwork',
  "Children's Accessories",
  'Backpacks',
  'Laptop Accessories',
  'Pouches',
  'Other Accessories',
  'Notebooks',
  'Journals',
  'Bookmarks',
  'Desk Accessories',
  'Office Supplies',
  'Birthday Gifts',
  'Special Occasion Gifts',
  'Seasonal Gifts',
  'Cute Gifts',
  'Personalised Gift Designs',
]);

export function hasLegacySubcategoriesOnly(subs?: string[]): boolean {
  if (!Array.isArray(subs) || subs.length === 0) return true;
  return subs.some((s) => LEGACY_STARTER_SUBCATEGORIES.has(s));
}

const CLEAR_CATEGORY_MAP: Record<string, OfficialCategoryId> = {
  clothing: 'clothing',
  apparel: 'clothing',
  stickers: 'stickers',
  'phone-cases': 'phone-cases',
  'phone case': 'phone-cases',
  'phone cases': 'phone-cases',
  'wall-art': 'wall-art',
  'art-decor': 'wall-art',
  'home-living': 'home-living',
  'kids-babies': 'kids-babies',
  kids: 'kids-babies',
  accessories: 'accessories',
  'stationery-office': 'stationery-office',
  stationery: 'stationery-office',
  gifts: 'gifts',
  'special-collections': 'gifts',
};

function isInvalidImagePath(path?: string): boolean {
  if (!path) return true;
  return path.startsWith('/src/assets/images/') || path.startsWith('svg:');
}

export function normalizeToOfficialCoreCategories(
  dbCategories: Category[]
): OfficialCategoryDefinition[] {
  const byId = new Map<string, Category>();
  for (const cat of dbCategories) {
    const rawId = cat.id.toLowerCase();
    const rawSlug = (cat.slug || '').toLowerCase();
    if (OFFICIAL_CATEGORY_IDS.has(rawId)) {
      byId.set(rawId, cat);
      continue;
    }
    const mappedId = CLEAR_CATEGORY_MAP[rawId] || CLEAR_CATEGORY_MAP[rawSlug];
    if (mappedId && !byId.has(mappedId)) {
      byId.set(mappedId, cat);
    }
  }

  return OFFICIAL_NINE_CATEGORIES.map((official) => {
    const saved = byId.get(official.id);
    if (!saved) return official;
    const useOfficialSubs = hasLegacySubcategoriesOnly(saved.subcategories);
    return {
      ...official,
      description:
        !useOfficialSubs && saved.description?.trim() ? saved.description : official.description,
      image: !isInvalidImagePath(saved.image) ? saved.image : official.image,
      subcategories: useOfficialSubs ? official.subcategories : saved.subcategories,
      isActive: true,
    };
  });
}

export interface ProductCategoryResolution {
  categoryId: OfficialCategoryId | string;
  categoryName: string;
  isOfficial: boolean;
  needsReview: boolean;
  suggestedOfficialId: OfficialCategoryId | null;
}

export function resolveProductCategory(
  product: Pick<Product, 'categoryId' | 'categoryName' | 'subcategory' | 'tags'>
): ProductCategoryResolution {
  const rawId = (product.categoryId || '').toLowerCase().trim();
  const subLower = (product.subcategory || '').toLowerCase();

  if (OFFICIAL_CATEGORY_IDS.has(rawId)) {
    const official = OFFICIAL_NINE_CATEGORIES.find((c) => c.id === rawId)!;
    return {
      categoryId: official.id,
      categoryName: official.name,
      isOfficial: true,
      needsReview: false,
      suggestedOfficialId: official.id,
    };
  }

  const direct = CLEAR_CATEGORY_MAP[rawId];
  if (direct) {
    const targetId =
      rawId === 'accessories' && subLower.includes('phone') ? 'phone-cases' : direct;
    const official = OFFICIAL_NINE_CATEGORIES.find((c) => c.id === targetId)!;
    return {
      categoryId: official.id,
      categoryName: official.name,
      isOfficial: true,
      needsReview: false,
      suggestedOfficialId: official.id,
    };
  }

  const combined = `${product.subcategory || ''} ${(product.tags || []).join(' ')}`.toLowerCase();
  let suggested: OfficialCategoryId | null = 'wall-art';
  if (combined.includes('sticker')) suggested = 'stickers';
  else if (
    combined.includes('kid') ||
    combined.includes('baby') ||
    combined.includes('one-piece')
  ) {
    suggested = 'kids-babies';
  } else if (
    combined.includes('shirt') ||
    combined.includes('hoodie') ||
    combined.includes('sweatshirt') ||
    combined.includes('dress') ||
    combined.includes('tank top')
  ) {
    suggested = 'clothing';
  } else if (
    combined.includes('iphone') ||
    combined.includes('samsung') ||
    combined.includes('phone')
  ) {
    suggested = 'phone-cases';
  } else if (
    combined.includes('mug') ||
    combined.includes('pillow') ||
    combined.includes('blanket') ||
    combined.includes('apron') ||
    combined.includes('coaster') ||
    combined.includes('puzzle') ||
    combined.includes('acrylic')
  ) {
    suggested = 'home-living';
  } else if (
    combined.includes('tote') ||
    combined.includes('pouch') ||
    combined.includes('pin') ||
    combined.includes('tech accessor') ||
    combined.includes('hat') ||
    combined.includes('sock')
  ) {
    suggested = 'accessories';
  } else if (
    combined.includes('notebook') ||
    combined.includes('journal') ||
    combined.includes('greeting') ||
    combined.includes('postcard') ||
    combined.includes('mouse pad') ||
    combined.includes('desk mat')
  ) {
    suggested = 'stationery-office';
  } else if (combined.includes('gift')) {
    suggested = 'gifts';
  }

  return {
    categoryId: product.categoryId,
    categoryName: product.categoryName || 'Needs Category Review',
    isOfficial: false,
    needsReview: true,
    suggestedOfficialId: suggested,
  };
}
