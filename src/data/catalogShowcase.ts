import { OFFICIAL_CORE_CATEGORIES } from '../lib/officialCategories';
import { ArtCollection, Category, Marketplace, Product, SiteSettings } from '../types/artlab';

export const APP_ICON_IMAGE = '/assets/aistudio/MJSharmii_s_ArtLab_logo_3_c780b3af.png';
export const LOGO_LOCKUP_IMAGE = '/assets/aistudio/MJSharmii_s_ArtLab_logo_3_c780b3af.png';
export const GALLERY_HERO_ART_IMAGE = '/assets/aistudio/Art_Gallery_f9e92b79.png';
export const FEATURED_HALL_ART_IMAGE = '/assets/aistudio/art_1_acb97f79.png';
export const FEATURED_MUSE_ART_IMAGE = '/assets/aistudio/art_2_c0059571.png';
export const FEATURED_SAMURAI_ART_IMAGE = '/assets/aistudio/art_4_3510d8bd.png';
export const FEATURED_TYPOGRAPHY_ART_IMAGE = '/assets/aistudio/art_7_1402fdee.png';
export const SECONDARY_GALLERY_ART_IMAGE = FEATURED_HALL_ART_IMAGE;
export const LOGO_IMAGE = APP_ICON_IMAGE;
export const HERO_BANNER_IMAGE = GALLERY_HERO_ART_IMAGE;

export interface EditorialGalleryVisual {
  id: string;
  title: string;
  genre: string;
  medium: string;
  image: string;
  collectionSlug: string;
}

// Curated visual gallery archive built strictly from genuine studio artwork assets
export const STUDIO_GALLERY_ARTWORKS: EditorialGalleryVisual[] = [
  {
    id: 'art-gallery-muse',
    title: 'Atelier of the Renaissance Muse',
    genre: 'Travel & Culture',
    medium: 'Mixed Atelier Painting & Architectural Study',
    image: GALLERY_HERO_ART_IMAGE,
    collectionSlug: 'wall-art',
  },
  {
    id: 'art-grand-sanctuary',
    title: 'Grand Skylight Gallery Sanctuary',
    genre: 'Minimalist Art',
    medium: 'Museum Interior & Relief Composition',
    image: FEATURED_HALL_ART_IMAGE,
    collectionSlug: 'minimalist-art',
  },
  {
    id: 'art-classical-crown',
    title: 'Laurel Crown & Coastal Temple',
    genre: 'Fantasy & Mythology',
    medium: 'Fine Oil Portraiture & Gold Leaf Study',
    image: FEATURED_MUSE_ART_IMAGE,
    collectionSlug: 'fantasy-mythology',
  },
  {
    id: 'art-crimson-ronin',
    title: 'Crimson Ronin Under the Harvest Moon',
    genre: 'Anime & Cartoon',
    medium: 'Atmospheric Narrative Illustration',
    image: FEATURED_SAMURAI_ART_IMAGE,
    collectionSlug: 'travel-culture',
  },
  {
    id: 'art-typography-kintsugi',
    title: 'The Art of Typography — Kintsugi Study',
    genre: 'Typography',
    medium: 'Sculptural Gold-Vein Type Poster',
    image: FEATURED_TYPOGRAPHY_ART_IMAGE,
    collectionSlug: 'typography',
  },
];

export const DEFAULT_COLLECTION_COVERS: Record<string, string> = {
  clothing: FEATURED_SAMURAI_ART_IMAGE,
  stickers: FEATURED_TYPOGRAPHY_ART_IMAGE,
  'wall-art': FEATURED_HALL_ART_IMAGE,
  accessories: FEATURED_MUSE_ART_IMAGE,
  'fantasy-kingdom': FEATURED_MUSE_ART_IMAGE,
  'fantasy-mythology': FEATURED_MUSE_ART_IMAGE,
  'kawaii-world': GALLERY_HERO_ART_IMAGE,
  'cute-kawaii': GALLERY_HERO_ART_IMAGE,
  'nature-wildlife': FEATURED_HALL_ART_IMAGE,
  'minimalist-lifestyle': FEATURED_HALL_ART_IMAGE,
  'minimalist-art': FEATURED_HALL_ART_IMAGE,
  'typography-studio': FEATURED_TYPOGRAPHY_ART_IMAGE,
  typography: FEATURED_TYPOGRAPHY_ART_IMAGE,
  'travel-culture': FEATURED_SAMURAI_ART_IMAGE,
  'seasonal-wonders': FEATURED_MUSE_ART_IMAGE,
  'seasonal-collections': FEATURED_MUSE_ART_IMAGE,
  'new-arrivals': GALLERY_HERO_ART_IMAGE,
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'default',
  heroHeadline: 'Discover Art Beyond Imagination.',
  heroSupportingText:
    "Explore original artwork, creative designs, and distinctive merchandise crafted inside MJSharmii's ArtLab.",
  heroPrimaryCta: 'Explore Collections',
  heroSecondaryCta: 'Discover New Arrivals',
  heroImage: GALLERY_HERO_ART_IMAGE,
  announcementText:
    'Independent international art showcase · Discover curated designs available on Redbubble, Etsy & Pinterest.',
  announcementActive: true,
  aboutStory:
    "Founded by M.J. Mujesh Dharshan in Tamil Nadu, India, MJSharmii's ArtLab is an independent creative art boutique dedicated to original illustrations, imaginative storytelling, expressive typography, and wearable merchandise—curated for discovery and direct ordering through trusted international marketplaces.",
};

export const INITIAL_MARKETPLACES: Marketplace[] = [
  {
    id: 'redbubble',
    name: 'Redbubble',
    slug: 'redbubble',
    baseUrl: 'https://www.redbubble.com',
    marketplaceType: 'storefront',
    isEnabled: true,
    description:
      'Independent print-on-demand apparel, die-cut vinyl stickers, protective phone cases, mugs, and archival wall art.',
    regionalNotes: 'Produced locally & shipped worldwide through regional fulfilment partners.',
    displayOrder: 1,
  },
  {
    id: 'etsy',
    name: 'Etsy',
    slug: 'etsy',
    baseUrl: 'https://www.etsy.com',
    marketplaceType: 'storefront',
    isEnabled: true,
    description:
      'Curated studio art editions, collector prints, stationery keepsakes, and independent artist merchandise.',
    regionalNotes: 'Direct storefront checkout and shipping managed independently on Etsy.',
    displayOrder: 2,
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    slug: 'pinterest',
    baseUrl: 'https://www.pinterest.com',
    marketplaceType: 'discovery',
    isEnabled: true,
    description:
      'Visual inspiration boards, style moodboards, and curated artwork pins for saving and artistic discovery.',
    regionalNotes: 'Discovery gallery only — purchases occur on authorized storefront links.',
    displayOrder: 3,
  },
];

export const INITIAL_CATEGORIES: Category[] = OFFICIAL_CORE_CATEGORIES.map(
  ({ iconKey: _iconKey, ...category }) => category
);

export const INITIAL_COLLECTIONS: ArtCollection[] = [
  {
    id: 'wall-art',
    title: 'Wall Art & Fine Prints',
    slug: 'wall-art',
    description: 'Museum-inspired canvas editions, framed fine prints, and focal gallery compositions.',
    coverImage: FEATURED_HALL_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 1,
  },
  {
    id: 'fantasy-kingdom',
    title: 'Fantasy & Mythology',
    slug: 'fantasy-mythology',
    description: 'Classical laurel figures, celestial folklore, and gilded atmospheric sanctuaries.',
    coverImage: FEATURED_MUSE_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 2,
  },
  {
    id: 'typography-studio',
    title: 'Typography & Editorial',
    slug: 'typography',
    description: 'Sculptural serif lettering, kintsugi gold-leaf studies, and gallery manifesto posters.',
    coverImage: FEATURED_TYPOGRAPHY_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 3,
  },
  {
    id: 'travel-culture',
    title: 'Anime & Cultural Worlds',
    slug: 'travel-culture',
    description: 'Narrative illustration celebrating samurai heritage, harvest moons, and torii horizons.',
    coverImage: FEATURED_SAMURAI_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 4,
  },
  {
    id: 'clothing',
    title: 'Wearable Gallery Clothing',
    slug: 'clothing',
    description: 'Heavyweight tees, oversized cuts, hoodies, and sweatshirts stamped with studio art.',
    coverImage: FEATURED_SAMURAI_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 5,
  },
  {
    id: 'stickers',
    title: 'Collector Stickers',
    slug: 'stickers',
    description: 'Matte and clear vinyl die-cut stickers crafted for notebooks, devices, and keepsake albums.',
    coverImage: FEATURED_TYPOGRAPHY_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 6,
  },
  {
    id: 'accessories',
    title: 'Boutique Accessories',
    slug: 'accessories',
    description: 'Organic canvas tote bags, impact phone cases, pouches, and illustrated everyday objects.',
    coverImage: FEATURED_MUSE_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 7,
  },
  {
    id: 'kawaii-world',
    title: 'Cute & Kawaii',
    slug: 'cute-kawaii',
    description: 'Lighthearted illustrated characters and charming collector designs with joyful expression.',
    coverImage: GALLERY_HERO_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 8,
  },
  {
    id: 'nature-wildlife',
    title: 'Nature & Serenity',
    slug: 'nature-wildlife',
    description: 'Coastal sanctuaries, botanical silhouettes, and calm architectural vistas.',
    coverImage: FEATURED_HALL_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 9,
  },
  {
    id: 'minimalist-lifestyle',
    title: 'Minimalist & Architectural',
    slug: 'minimalist-art',
    description: 'Restrained geometry, porcelain warmth, and quiet museum compositions.',
    coverImage: FEATURED_HALL_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 10,
  },
  {
    id: 'seasonal-wonders',
    title: 'Seasonal Editions',
    slug: 'seasonal-collections',
    description: 'Curated solstice releases, festival keepsakes, and calendar editions.',
    coverImage: FEATURED_MUSE_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 11,
  },
  {
    id: 'new-arrivals',
    title: 'New Studio Arrivals',
    slug: 'new-arrivals',
    description: "The freshest original illustrations and merchandise published from MJSharmii's ArtLab.",
    coverImage: GALLERY_HERO_ART_IMAGE,
    productCount: 0,
    isFeatured: true,
    displayOrder: 12,
  },
];

// Genuine studio showcase editions using exclusively owner-uploaded artworks (zero external URLs or prices fabricated)
export const INITIAL_SHOWCASE_PRODUCTS: Product[] = [
  {
    id: 'atelier-renaissance-muse',
    title: 'Atelier of the Renaissance Muse',
    slug: 'atelier-of-the-renaissance-muse',
    shortDescription:
      'Original architectural study blending golden leaf halos, anatomical sketches, and classical portraiture.',
    fullDescription:
      "Created inside MJSharmii's ArtLab, this flagship study unites warm sepia draftsmanship with golden luminous contours, laurel crown detail, and sunlit Renaissance proportions.",
    mainImage: GALLERY_HERO_ART_IMAGE,
    galleryImages: [GALLERY_HERO_ART_IMAGE],
    categoryId: 'wall-art',
    categoryName: 'Wall Art',
    subcategory: 'Art Prints',
    artGenre: 'Travel & Culture, Fantasy & Mythology',
    artGenres: ['Travel & Culture', 'Fantasy & Mythology'],
    artStyle: 'Mixed Atelier Painting & Architectural Study',
    colorPalette: ['Antique Gold', 'Porcelain', 'Obsidian', 'Warm Sepia'],
    tags: ['original', 'renaissance', 'muse', 'print', 'atelier'],
    collectionId: 'wall-art',
    collectionName: 'Wall Art & Fine Prints',
    status: 'published',
    availability: 'available',
    isFeatured: true,
    isTrending: true,
    isNewArrival: true,
    viewCount: 0,
    clickCount: 0,
    seoTitle: "Atelier of the Renaissance Muse — MJSharmii's ArtLab",
    seoDescription:
      "Original studio artwork blending golden leaf halos and classical draftsmanship from MJSharmii's ArtLab.",
    createdBy: 'studio-showcase',
    isBaselineOnly: true,
  },
  {
    id: 'grand-skylight-gallery-sanctuary',
    title: 'Grand Skylight Gallery Sanctuary',
    slug: 'grand-skylight-gallery-sanctuary',
    shortDescription:
      'Symmetrical museum wing illuminated by arched glass skylights, carved marble reliefs, and gilded frames.',
    fullDescription:
      'An atmospheric study of European museum architecture bathed in dramatic natural daylight across polished stone, classical busts, and crimson velvet benches.',
    mainImage: FEATURED_HALL_ART_IMAGE,
    galleryImages: [FEATURED_HALL_ART_IMAGE],
    categoryId: 'wall-art',
    categoryName: 'Wall Art',
    subcategory: 'Canvas Prints',
    artGenre: 'Minimalist Art, Travel & Culture',
    artGenres: ['Minimalist Art', 'Travel & Culture'],
    artStyle: 'Museum Architectural Realism',
    colorPalette: ['Obsidian', 'Antique Gold', 'Slate Grey', 'Crimson'],
    tags: ['gallery', 'architecture', 'museum', 'canvas', 'print'],
    collectionId: 'minimalist-art',
    collectionName: 'Minimalist & Architectural',
    status: 'published',
    availability: 'available',
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    viewCount: 0,
    clickCount: 0,
    seoTitle: "Grand Skylight Gallery Sanctuary — MJSharmii's ArtLab",
    seoDescription:
      "Classical museum sanctuary study created for museum-grade canvas and print editions at MJSharmii's ArtLab.",
    createdBy: 'studio-showcase',
    isBaselineOnly: true,
  },
  {
    id: 'laurel-crown-coastal-temple',
    title: 'Laurel Crown & Coastal Temple',
    slug: 'laurel-crown-coastal-temple',
    shortDescription:
      'Fine gold-leaf mythological portrait set before coastal waterfalls and an ancient hillside temple.',
    fullDescription:
      'Inspired by gilded classical frescoes, this piece pairs expressive portraiture adorned with olive laurel foliage and white lilies against an ancient coastal citadel.',
    mainImage: FEATURED_MUSE_ART_IMAGE,
    galleryImages: [FEATURED_MUSE_ART_IMAGE],
    categoryId: 'wall-art',
    categoryName: 'Wall Art',
    subcategory: 'Framed Prints',
    artGenre: 'Fantasy & Mythology, Nature & Wildlife',
    artGenres: ['Fantasy & Mythology', 'Nature & Wildlife'],
    artStyle: 'Fine Oil Portraiture & Gold Leaf Study',
    colorPalette: ['Antique Gold', 'Crimson', 'Sage', 'Porcelain'],
    tags: ['fantasy', 'mythology', 'portrait', 'laurel', 'print'],
    collectionId: 'fantasy-mythology',
    collectionName: 'Fantasy & Mythology',
    status: 'published',
    availability: 'available',
    isFeatured: true,
    isTrending: true,
    isNewArrival: true,
    viewCount: 0,
    clickCount: 0,
    seoTitle: "Laurel Crown & Coastal Temple — MJSharmii's ArtLab",
    seoDescription:
      "Mythological gold-leaf portrait artwork from MJSharmii's ArtLab.",
    createdBy: 'studio-showcase',
    isBaselineOnly: true,
  },
  {
    id: 'crimson-ronin-harvest-moon',
    title: 'Crimson Ronin Under the Harvest Moon',
    slug: 'crimson-ronin-under-the-harvest-moon',
    shortDescription:
      'Atmospheric anime narrative artwork amidst autumn maple leaves, mountain shrines, and golden moonlight.',
    fullDescription:
      'Designed for statement apparel and large-format posters, this illustration captures a wandering samurai overlooking misty waterfalls, torii gates, and crimson autumn foliage.',
    mainImage: FEATURED_SAMURAI_ART_IMAGE,
    galleryImages: [FEATURED_SAMURAI_ART_IMAGE],
    categoryId: 'clothing',
    categoryName: 'Clothing',
    subcategory: 'T-Shirts',
    artGenre: 'Anime & Cartoon, Travel & Culture, Fantasy & Mythology',
    artGenres: ['Anime & Cartoon', 'Travel & Culture', 'Fantasy & Mythology'],
    artStyle: 'Atmospheric Narrative Illustration',
    colorPalette: ['Crimson', 'Antique Gold', 'Obsidian', 'Autumn Amber'],
    tags: ['anime', 'samurai', 'apparel', 't-shirt', 'culture'],
    collectionId: 'clothing',
    collectionName: 'Wearable Gallery Clothing',
    status: 'published',
    availability: 'available',
    isFeatured: true,
    isTrending: true,
    isNewArrival: true,
    viewCount: 0,
    clickCount: 0,
    seoTitle: "Crimson Ronin Under the Harvest Moon — MJSharmii's ArtLab",
    seoDescription:
      "Original anime narrative illustration for wearable art and posters at MJSharmii's ArtLab.",
    createdBy: 'studio-showcase',
    isBaselineOnly: true,
  },
  {
    id: 'art-of-typography-kintsugi',
    title: 'The Art of Typography — Kintsugi Study',
    slug: 'art-of-typography-kintsugi-study',
    shortDescription:
      'Sculptural gold serif lettering intertwined with classical kintsugi stone sculpture and deep crimson lilies.',
    fullDescription:
      'A manifesto celebration of form, hierarchy, and craft — combining bold Didone serif letterforms in brushed gold against obsidian marble fractured with luminous kintsugi seams.',
    mainImage: FEATURED_TYPOGRAPHY_ART_IMAGE,
    galleryImages: [FEATURED_TYPOGRAPHY_ART_IMAGE],
    categoryId: 'stickers',
    categoryName: 'Stickers',
    subcategory: 'Cool Stickers',
    artGenre: 'Typography, Minimalist Art',
    artGenres: ['Typography', 'Minimalist Art'],
    artStyle: 'Sculptural Gold-Vein Type Study',
    colorPalette: ['Obsidian', 'Antique Gold', 'Crimson'],
    tags: ['typography', 'kintsugi', 'gold', 'stickers', 'editorial'],
    collectionId: 'typography',
    collectionName: 'Typography & Editorial',
    status: 'published',
    availability: 'available',
    isFeatured: true,
    isTrending: false,
    isNewArrival: true,
    viewCount: 0,
    clickCount: 0,
    seoTitle: "The Art of Typography — Kintsugi Study — MJSharmii's ArtLab",
    seoDescription:
      "Sculptural gold typography study crafted inside MJSharmii's ArtLab.",
    createdBy: 'studio-showcase',
    isBaselineOnly: true,
  },
];

export const FAQ_ITEMS = [
  {
    question: "How do purchases work on MJSharmii's ArtLab?",
    answer:
      "MJSharmii's ArtLab is an independent creative showcase and product discovery platform. When you open any design, choose a verified partner storefront button such as Buy on Redbubble or Buy on Etsy to complete checkout, payment, and worldwide delivery directly on that marketplace.",
  },
  {
    question: 'Are digital artwork files available for download?',
    answer:
      "No. All original illustrations, typography studies, and visual previews displayed on MJSharmii's ArtLab are protected intellectual property shown strictly for gallery discovery and merchandise ordering. Artwork files are never offered for digital download.",
  },
  {
    question: 'Who handles shipping, sizing, returns, and customer support?',
    answer:
      'Production quality, payment processing, taxes, international shipping, and returns are managed directly by the independent partner marketplace where your order was placed.',
  },
  {
    question: 'Why do some products appear on multiple marketplaces?',
    answer:
      'Some illustrations are available across several print-on-demand or boutique platforms depending on medium and regional fulfilment. Only verified direct listing URLs configured by the studio owner are shown on a product page.',
  },
  {
    question: 'Can I save my favourite designs without creating an account?',
    answer:
      'Yes. Guests can save favourites locally right in the browser, or sign in optionally with Google to synchronise saved designs across devices.',
  },
];
