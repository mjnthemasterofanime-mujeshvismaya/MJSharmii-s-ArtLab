import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import {
  RuleDraw,
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { OFFICIAL_ARTWORK_GENRES, parseProductGenres } from '../lib/officialCategories';
import { usePageSeo } from '../lib/seo';
import { ArtCollection, Product } from '../types/artlab';

function matchesCollection(product: Product, collection: ArtCollection): boolean {
  if (product.collectionId === collection.id || product.collectionId === collection.slug) {
    return true;
  }
  const genres = parseProductGenres(product.artGenre, product.artGenres).map((g) => g.toLowerCase());
  const key = collection.slug || collection.id;
  if (key === 'stickers') return product.categoryId === 'stickers';
  if (key === 'clothing' || key === 'apparel') {
    return product.categoryId === 'clothing' || product.categoryId === 'kids-babies';
  }
  if (key === 'wall-art' || key === 'art-prints') {
    return (
      product.categoryId === 'wall-art' ||
      product.tags.some((t) => t.toLowerCase().includes('print'))
    );
  }
  if (key === 'accessories') {
    return product.categoryId === 'accessories' || product.categoryId === 'phone-cases';
  }
  if (key === 'new-arrivals') return product.isNewArrival;
  if (key === 'fantasy-mythology' || key === 'fantasy-kingdom') {
    return (
      genres.some((g) => g.includes('fantasy')) ||
      product.subcategory.toLowerCase().includes('fantasy')
    );
  }
  if (key === 'cute-kawaii' || key === 'kawaii-world') {
    return (
      genres.some((g) => g.includes('kawaii') || g.includes('cute')) ||
      product.tags.includes('kawaii')
    );
  }
  if (key === 'nature-wildlife') {
    return (
      genres.some((g) => g.includes('nature') || g.includes('wildlife')) ||
      product.tags.includes('nature')
    );
  }
  if (key === 'minimalist-art' || key === 'minimalist-lifestyle') {
    return (
      genres.some((g) => g.includes('minimalist')) ||
      product.artStyle.toLowerCase().includes('minimalist') ||
      product.tags.includes('minimalist')
    );
  }
  if (key === 'typography' || key === 'typography-studio') {
    return (
      genres.some((g) => g.includes('typography')) ||
      product.tags.includes('typography')
    );
  }
  if (key === 'travel-culture') {
    return genres.some(
      (g) => g.includes('culture') || g.includes('travel') || g.includes('anime')
    );
  }
  if (key === 'seasonal-collections' || key === 'seasonal-wonders') {
    return (
      product.categoryId === 'gifts' ||
      product.subcategory.toLowerCase().includes('gift')
    );
  }
  return false;
}

interface StripPalette {
  topGlow: string;
  bottomGlow: string;
  accentLine: string;
}

const STRIP_PALETTES: StripPalette[] = [
  {
    topGlow: 'rgba(141, 38, 59, 0.42)',
    bottomGlow: 'rgba(23, 45, 80, 0.56)',
    accentLine: 'rgba(141, 38, 59, 0.85)',
  },
  {
    topGlow: 'rgba(23, 45, 80, 0.58)',
    bottomGlow: 'rgba(141, 38, 59, 0.36)',
    accentLine: 'rgba(213, 208, 203, 0.48)',
  },
  {
    topGlow: 'rgba(141, 38, 59, 0.36)',
    bottomGlow: 'rgba(23, 45, 80, 0.62)',
    accentLine: 'rgba(141, 38, 59, 0.72)',
  },
  {
    topGlow: 'rgba(23, 45, 80, 0.54)',
    bottomGlow: 'rgba(213, 208, 203, 0.14)',
    accentLine: 'rgba(213, 208, 203, 0.52)',
  },
  {
    topGlow: 'rgba(141, 38, 59, 0.46)',
    bottomGlow: 'rgba(16, 17, 20, 0.9)',
    accentLine: 'rgba(141, 38, 59, 0.88)',
  },
  {
    topGlow: 'rgba(23, 45, 80, 0.62)',
    bottomGlow: 'rgba(141, 38, 59, 0.42)',
    accentLine: 'rgba(213, 208, 203, 0.45)',
  },
];

function getDefaultExpandedIndex(rowIdx: number, rowLength: number): number {
  if (rowIdx === 0 && rowLength >= 4) return 3;
  return 0;
}

export const CollectionsPage: React.FC = () => {
  const { collections, products } = useArtLab();
  const [collectionFilter, setCollectionFilter] = useState<'all' | 'apparel' | 'art'>('all');
  const [activeByRow, setActiveByRow] = useState<Record<number, number>>({});

  usePageSeo({
    title: 'Explore Collections',
    description:
      "Browse curated art collections at MJSharmii's ArtLab across wall art, fantasy & mythology, typography, anime & cultural worlds, clothing, stickers, accessories, and seasonal editions.",
  });

  const filteredCollections = useMemo(() => {
    if (collectionFilter === 'all') return collections;
    if (collectionFilter === 'apparel') {
      return collections.filter((c) =>
        ['clothing', 'stickers', 'accessories', 'seasonal-wonders', 'new-arrivals'].includes(c.id)
      );
    }
    return collections.filter((c) =>
      [
        'wall-art',
        'fantasy-kingdom',
        'typography-studio',
        'travel-culture',
        'kawaii-world',
        'nature-wildlife',
        'minimalist-lifestyle',
      ].includes(c.id)
    );
  }, [collections, collectionFilter]);

  const collectionRows = useMemo(() => {
    if (filteredCollections.length === 0) return [];
    const chunkSize =
      filteredCollections.length <= 6
        ? filteredCollections.length
        : Math.ceil(filteredCollections.length / 2);

    const rows: { items: ArtCollection[]; startIndex: number }[] = [];
    for (let i = 0; i < filteredCollections.length; i += chunkSize) {
      rows.push({
        items: filteredCollections.slice(i, i + chunkSize),
        startIndex: i,
      });
    }
    return rows;
  }, [filteredCollections]);

  const handleFilterChange = (nextFilter: 'all' | 'apparel' | 'art') => {
    setCollectionFilter(nextFilter);
    setActiveByRow({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/18 flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
        <div>
          <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B] mb-2">
            Curated Exhibitions
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
            Curated Collections
          </h1>
          <p className="mt-3 text-base text-[#D5D0CB]/75 max-w-2xl leading-relaxed">
            Thematic studio exhibitions uniting original illustrations across wall art, mythology, typography, apparel, stickers, and accessories. Select any capsule to expand its showcase.
          </p>
        </div>

        <div className="inline-flex p-1 border border-[#D5D0CB]/20 bg-[#172D50]/35 rounded-sm shrink-0">
          {(
            [
              { id: 'all', label: 'All Curations' },
              { id: 'art', label: 'Art Themes' },
              { id: 'apparel', label: 'Boutique Merchandise' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleFilterChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-xs font-brand text-xs font-medium transition-colors whitespace-nowrap ${
                collectionFilter === tab.id
                  ? 'bg-[#8D263B] text-[#D5D0CB]'
                  : 'text-[#D5D0CB]/75 hover:text-[#D5D0CB]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      <div className="mt-12 space-y-10">
        {collectionRows.map((row, rowIdx) => {
          const activeColIdx =
            activeByRow[rowIdx] !== undefined && activeByRow[rowIdx] < row.items.length
              ? activeByRow[rowIdx]
              : getDefaultExpandedIndex(rowIdx, row.items.length);

          return (
            <ScrollReveal
              key={`${collectionFilter}-row-${rowIdx}`}
              delay={rowIdx * 0.08}
            >
            <div
              className="flex flex-col md:flex-row gap-3.5 md:gap-4 items-stretch md:h-[400px]"
            >
              {row.items.map((col, colIdx) => {
                const globalIndex = row.startIndex + colIdx;
                const matchedCount = products.filter((p) => matchesCollection(p, col)).length;
                const isExpanded = activeColIdx === colIdx;
                const palette = STRIP_PALETTES[globalIndex % STRIP_PALETTES.length];
                const displayNumber = globalIndex + 1;

                const activateCard = () => {
                  setActiveByRow((prev) => ({ ...prev, [rowIdx]: colIdx }));
                };

                return (
                  <div
                    key={col.id}
                    data-active={isExpanded ? 'true' : 'false'}
                    role={isExpanded ? undefined : 'button'}
                    tabIndex={isExpanded ? undefined : 0}
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? undefined
                        : `Expand ${col.title} collection (${matchedCount} designs)`
                    }
                    onClick={!isExpanded ? activateCard : undefined}
                    onKeyDown={
                      !isExpanded
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              activateCard();
                            }
                          }
                        : undefined
                    }
                    className={`group collection-strip-card flex flex-col justify-between select-none ${
                      isExpanded
                        ? 'min-h-[270px] md:min-h-0 md:h-full'
                        : 'h-[76px] md:h-full cursor-pointer'
                    }`}
                  >
                    {/* Atmospheric Dual-Tone Gradient Backdrop (Zero Photos) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                      style={{
                        background: `
                          radial-gradient(circle at 72% 24%, ${palette.topGlow} 0%, transparent 56%),
                          radial-gradient(circle at 22% 82%, ${palette.bottomGlow} 0%, transparent 58%),
                          linear-gradient(180deg, rgba(213,208,203,0.04) 0%, rgba(16,17,20,0.45) 52%, rgba(16,17,20,0.96) 100%)
                        `,
                        opacity: isExpanded ? 1 : 0.78,
                      }}
                    />

                    {/* Subtle Floating Ambient Aura Orbs inside Expanded Card */}
                    {isExpanded && (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div
                          className="aura-orb-primary absolute -top-16 right-8 w-64 h-64 rounded-full blur-3xl opacity-55"
                          style={{ background: palette.topGlow }}
                        />
                        <div
                          className="aura-orb-secondary absolute -bottom-20 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-45"
                          style={{ background: palette.bottomGlow }}
                        />
                      </div>
                    )}

                    {/* Top Metallic Rim Glint */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${palette.accentLine}, transparent)`,
                        opacity: isExpanded ? 0.95 : 0.45,
                      }}
                    />

                    {/* Collapsed View: Desktop Vertical Capsule + Mobile Compact Bar */}
                    {!isExpanded && (
                      <>
                        {/* Desktop Vertical Capsule Content */}
                        <div className="relative z-10 hidden md:flex flex-col items-center justify-between h-full py-6 px-2">
                          <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D5D0CB]/70 uppercase">
                            {String(matchedCount).padStart(2, '0')}
                          </span>
                          <span className="collection-vertical-title font-editorial text-[15px] tracking-[0.06em] text-[#D5D0CB]/85 group-hover:text-[#8D263B] transition-colors truncate max-h-[210px]">
                            {col.title}
                          </span>
                          <div className="collection-strip-circle w-12 h-12 rounded-full flex items-center justify-center shrink-0 font-mono-tabular text-sm font-semibold text-[#D5D0CB]">
                            {displayNumber}
                          </div>
                        </div>

                        {/* Mobile Horizontal Compact Strip */}
                        <div className="relative z-10 flex md:hidden items-center justify-between gap-3 h-full px-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="collection-strip-circle w-11 h-11 rounded-full flex items-center justify-center shrink-0 font-mono-tabular text-sm font-semibold text-[#D5D0CB]">
                              {displayNumber}
                            </div>
                            <div className="min-w-0">
                              <p className="font-editorial text-lg text-[#D5D0CB] truncate">
                                {col.title}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#8D263B] shrink-0">
                            {matchedCount} {matchedCount === 1 ? 'Design' : 'Designs'}
                          </span>
                        </div>
                      </>
                    )}

                    {/* Expanded View */}
                    {isExpanded && (
                      <div className="relative z-10 flex flex-col justify-between h-full p-6 sm:p-8">
                        <div className="flex items-center justify-between gap-4 border-b border-[#D5D0CB]/15 pb-3.5">
                          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#D5D0CB]/85 inline-flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#8D263B]" aria-hidden="true" />
                            <span>
                              Exhibition {String(displayNumber).padStart(2, '0')} · {matchedCount}{' '}
                              {matchedCount === 1 ? 'Design' : 'Designs'}
                            </span>
                          </span>
                          <span className="hidden sm:inline font-brand text-[11px] uppercase tracking-[0.16em] text-[#D5D0CB]/55">
                            Atelier Curation
                          </span>
                        </div>

                        <div className="mt-auto pt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                          <div className="flex items-start sm:items-end gap-4 min-w-0">
                            <div className="collection-strip-circle w-12 h-12 rounded-full flex items-center justify-center shrink-0 font-mono-tabular text-sm font-semibold text-[#D5D0CB]">
                              {displayNumber}
                            </div>
                            <div className="min-w-0">
                              <h2 className="font-editorial text-2xl sm:text-3xl font-medium uppercase tracking-[0.04em] text-[#D5D0CB] leading-tight">
                                {col.title}
                              </h2>
                              <p className="mt-1.5 text-sm text-[#D5D0CB]/75 leading-relaxed max-w-xl line-clamp-2">
                                {col.description}
                              </p>
                            </div>
                          </div>

                          <Link
                            to={`/collections/${col.slug}`}
                            className="btn-3d-primary shrink-0 px-5 py-2.5 rounded-full font-brand text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-end"
                          >
                            <span>Enter Collection</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
};

export const CollectionDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { collections, products } = useArtLab();
  const [genreFilter, setGenreFilter] = useState('');

  const collection = collections.find((c) => c.slug === slug || c.id === slug);
  const collectionProducts = collection ? products.filter((p) => matchesCollection(p, collection)) : [];
  const matchingProducts = useMemo(() => {
    if (!genreFilter) return collectionProducts;
    return collectionProducts.filter((p) =>
      parseProductGenres(p.artGenre, p.artGenres).some(
        (g) => g.toLowerCase() === genreFilter.toLowerCase()
      )
    );
  }, [collectionProducts, genreFilter]);

  usePageSeo({
    title: collection?.seoTitle || collection?.title || 'Collection Showcase',
    description: collection?.seoDescription || collection?.description || 'Curated creative collection.',
  });

  if (!collection) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl font-medium text-[#D5D0CB]">Collection Not Found</h1>
        <Link
          to="/collections"
          className="btn-3d-primary mt-6 inline-block px-6 py-3 rounded-sm font-brand text-xs font-semibold"
        >
          View All Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-6">
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 font-brand text-xs font-semibold text-[#D5D0CB]/70 hover:text-[#8D263B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All Collections</span>
        </Link>
      </div>

      <ScrollReveal className="pb-10 border-b border-[#D5D0CB]/18 max-w-3xl space-y-4">
        <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B]">
          Curated Collection · {collectionProducts.length} Active Designs
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
          {collection.title}
        </h1>
        <p className="text-base text-[#D5D0CB]/80 max-w-2xl leading-relaxed">
          {collection.description}
        </p>
      </ScrollReveal>

      {/* Collection Genre Filter Bar */}
      <ScrollReveal className="py-5 border-b border-[#D5D0CB]/18 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGenreFilter('')}
            className={`px-3 py-1.5 font-brand text-xs transition-colors border ${
              !genreFilter
                ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B]'
                : 'bg-[#172D50]/45 text-[#D5D0CB] border-[#D5D0CB]/20 hover:border-[#8D263B]'
            }`}
          >
            All Types of Art
          </button>
          {OFFICIAL_ARTWORK_GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setGenreFilter(genre)}
              className={`px-3 py-1.5 font-brand text-xs transition-colors border ${
                genreFilter === genre
                  ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B]'
                  : 'bg-[#172D50]/45 text-[#D5D0CB] border-[#D5D0CB]/20 hover:border-[#8D263B]'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </ScrollReveal>

      <div className="mt-12">
        {matchingProducts.length === 0 ? (
          <ScrollReveal className="p-12 text-center panel-3d-recessed rounded-sm max-w-2xl mx-auto">
            <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
              New creations are being prepared.
            </h2>
            <p className="mt-2 text-sm text-[#D5D0CB]/75">
              Discover the artistic world of MJSharmii&apos;s ArtLab.
            </p>
            <Link
              to="/explore"
              className="btn-3d-primary mt-6 inline-block px-6 py-2.5 rounded-sm font-brand text-xs font-semibold"
            >
              Explore All Designs
            </Link>
          </ScrollReveal>
        ) : (
          <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {matchingProducts.map((product) => (
              <ScrollStaggerItem key={product.id}>
                <ProductCard product={product} />
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        )}
      </div>
    </div>
  );
};
