import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import {
  RuleDraw,
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import {
  OFFICIAL_ARTWORK_GENRES,
  parseProductGenres,
  resolveProductCategory,
} from '../lib/officialCategories';
import { usePageSeo } from '../lib/seo';

interface ExplorePageProps {
  presetMode?: 'all' | 'new' | 'featured' | 'trending';
}

const PAGE_SIZE = 9;

export const ExplorePage: React.FC<ExplorePageProps> = ({ presetMode = 'all' }) => {
  const { products, categories, collections, marketplaces, productLinksMap, isAdmin } = useArtLab();
  const [searchParams, setSearchParams] = useSearchParams();

  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSubcategory, setSelectedSubcategory] = useState(searchParams.get('sub') || '');
  const [selectedCollection, setSelectedCollection] = useState(searchParams.get('collection') || '');
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genre') || '');
  const [selectedStyle, setSelectedStyle] = useState(searchParams.get('style') || '');
  const [selectedColor, setSelectedColor] = useState(searchParams.get('color') || '');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [selectedMarketplaceFilter, setSelectedMarketplaceFilter] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'featured' | 'popular' | 'alpha'>(
    presetMode === 'trending' ? 'popular' : presetMode === 'featured' ? 'featured' : 'newest'
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setQueryText(searchParams.get('q') || '');
    const rawCat = searchParams.get('category') || '';
    if (rawCat) {
      const mapped = resolveProductCategory({
        categoryId: rawCat,
        categoryName: '',
        subcategory: searchParams.get('sub') || '',
        tags: [],
      });
      setSelectedCategory(mapped.isOfficial ? String(mapped.categoryId) : rawCat);
    } else {
      setSelectedCategory('');
    }
    setSelectedSubcategory(searchParams.get('sub') || '');
    setSelectedCollection(searchParams.get('collection') || '');
    setSelectedGenre(searchParams.get('genre') || '');
    setSelectedStyle(searchParams.get('style') || '');
  }, [searchParams]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.id === selectedCategory || c.slug === selectedCategory),
    [categories, selectedCategory]
  );

  const pageMeta = useMemo(() => {
    if (presetMode === 'new') {
      return { title: 'New Arrivals', subtitle: 'Latest original artwork releases and fresh studio drops.' };
    }
    if (presetMode === 'featured') {
      return { title: 'Featured Artwork', subtitle: "Handpicked signature creations from MJSharmii's ArtLab." };
    }
    if (presetMode === 'trending') {
      return { title: 'Trending Creations', subtitle: 'Most discovered and visited designs across the studio.' };
    }
    if (selectedGenre) {
      return {
        title: `${selectedGenre} Works`,
        subtitle: `Explore original designs curated under the ${selectedGenre} art type.`,
      };
    }
    if (activeCategoryObj) {
      return {
        title: activeCategoryObj.name,
        subtitle: activeCategoryObj.description,
      };
    }
    return {
      title: 'Explore All Designs',
      subtitle: 'Discover original illustrations, stickers, apparel, wall art, and merchandise curated by category, subcategory, and type of art.',
    };
  }, [presetMode, activeCategoryObj, selectedGenre]);

  usePageSeo({
    title: pageMeta.title,
    description: pageMeta.subtitle,
  });

  const genres = useMemo(() => {
    const productGenres = products.flatMap((p) => parseProductGenres(p.artGenre, p.artGenres));
    return Array.from(new Set([...OFFICIAL_ARTWORK_GENRES, ...productGenres]));
  }, [products]);

  const styles = useMemo(
    () => Array.from(new Set(products.map((p) => p.artStyle).filter(Boolean))).sort(),
    [products]
  );

  const colors = useMemo(
    () => Array.from(new Set(products.flatMap((p) => p.colorPalette || []).filter(Boolean))).sort(),
    [products]
  );

  const advancedFilterCount = [
    selectedCollection,
    selectedStyle,
    selectedColor,
    selectedAvailability,
    selectedMarketplaceFilter,
  ].filter(Boolean).length;

  const hasAnyFilter = Boolean(
    queryText.trim() || selectedCategory || selectedSubcategory || selectedGenre || advancedFilterCount > 0
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (presetMode === 'new') list = list.filter((p) => p.isNewArrival);
    if (presetMode === 'featured') list = list.filter((p) => p.isFeatured);
    if (presetMode === 'trending') list = list.filter((p) => p.isTrending);

    const q = queryText.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.artGenre.toLowerCase().includes(q) ||
          p.collectionName.toLowerCase().includes(q) ||
          p.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (selectedCategory) {
      list = list.filter(
        (p) =>
          p.categoryId === selectedCategory ||
          p.categoryName.toLowerCase() === selectedCategory.toLowerCase() ||
          resolveProductCategory(p).categoryId === selectedCategory
      );
    }
    if (selectedSubcategory) {
      list = list.filter((p) => p.subcategory.toLowerCase() === selectedSubcategory.toLowerCase());
    }
    if (selectedCollection) {
      list = list.filter(
        (p) =>
          p.collectionId === selectedCollection ||
          p.collectionName.toLowerCase() === selectedCollection.toLowerCase()
      );
    }
    if (selectedGenre) {
      list = list.filter((p) =>
        parseProductGenres(p.artGenre, p.artGenres).some(
          (g) => g.toLowerCase() === selectedGenre.toLowerCase()
        )
      );
    }
    if (selectedStyle) {
      list = list.filter((p) => p.artStyle === selectedStyle);
    }
    if (selectedColor) {
      list = list.filter((p) => p.colorPalette.includes(selectedColor));
    }
    if (selectedAvailability) {
      list = list.filter((p) => p.availability === selectedAvailability);
    }
    if (selectedMarketplaceFilter) {
      list = list.filter((p) => {
        const activeLinks = productLinksMap[p.id] || [];
        return (
          activeLinks.some(
            (l) =>
              l.marketplaceId === selectedMarketplaceFilter ||
              l.marketplaceName.toLowerCase() === selectedMarketplaceFilter.toLowerCase()
          ) || p.tags.some((t) => t.toLowerCase() === selectedMarketplaceFilter.toLowerCase())
        );
      });
    }

    if (sortBy === 'alpha') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'popular') {
      list.sort((a, b) => b.viewCount + b.clickCount * 2 - (a.viewCount + a.clickCount * 2));
    } else if (sortBy === 'featured') {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    } else {
      list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    }

    return list;
  }, [
    products,
    productLinksMap,
    presetMode,
    queryText,
    selectedCategory,
    selectedSubcategory,
    selectedCollection,
    selectedGenre,
    selectedStyle,
    selectedColor,
    selectedAvailability,
    selectedMarketplaceFilter,
    sortBy,
  ]);

  const resetFilters = () => {
    setQueryText('');
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSelectedCollection('');
    setSelectedGenre('');
    setSelectedStyle('');
    setSelectedColor('');
    setSelectedAvailability('');
    setSelectedMarketplaceFilter('');
    setSortBy('newest');
    setSearchParams({});
  };

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/18 relative">
        <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B] mb-2">
          MJSharmii&apos;s ArtLab Archive
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
          {pageMeta.title}
        </h1>
        <p className="mt-3 text-base text-[#D5D0CB]/75 max-w-2xl leading-relaxed">
          {pageMeta.subtitle}
        </p>
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      {/* 7 Official Types of Art Quick Bar (Distinct from 9 Product Categories) */}
      <ScrollReveal delay={0.05} className="my-5 p-4 panel-3d-recessed rounded-sm flex flex-wrap items-center gap-2.5">
        <span className="font-brand text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D5D0CB]/65 mr-1">
          Types of Art:
        </span>
        <button
          type="button"
          onClick={() => {
            setSelectedGenre('');
            const next = new URLSearchParams(searchParams);
            next.delete('genre');
            setSearchParams(next);
          }}
          className={`px-3.5 py-1.5 rounded-sm font-brand text-xs font-semibold transition-all ${
            !selectedGenre ? 'btn-3d-primary' : 'btn-3d-secondary'
          }`}
        >
          All Art Types
        </button>
        {genres.map((genre) => (
          <button
            key={genre}
            type="button"
            onClick={() => {
              const nextVal = selectedGenre === genre ? '' : genre;
              setSelectedGenre(nextVal);
              const next = new URLSearchParams(searchParams);
              if (nextVal) next.set('genre', nextVal);
              else next.delete('genre');
              setSearchParams(next);
            }}
            className={`px-3.5 py-1.5 rounded-sm font-brand text-xs font-semibold transition-all ${
              selectedGenre === genre ? 'btn-3d-primary' : 'btn-3d-secondary'
            }`}
          >
            {genre}
          </button>
        ))}
      </ScrollReveal>

      {/* Primary Search + Category + Subcategory + More Filters */}
      <ScrollReveal delay={0.08} className="p-5 card-3d-porcelain rounded-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 flex items-center rounded-sm border border-[#D5D0CB]/20 bg-[#101114] px-3 shadow-inner focus-within:border-[#8D263B]">
            <Search className="w-4 h-4 text-[#D5D0CB]/60 shrink-0" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search artwork or keyword..."
              aria-label="Filter by keyword"
              className="w-full px-2.5 py-2.5 text-sm bg-transparent text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCategory(val);
                setSelectedSubcategory('');
                const next = new URLSearchParams(searchParams);
                if (val) next.set('category', val);
                else next.delete('category');
                next.delete('sub');
                setSearchParams(next);
              }}
              aria-label="Filter by category"
              className="w-full min-h-[42px] px-3 py-2 text-sm font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                All 9 Categories
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#101114] text-[#D5D0CB]">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedSubcategory}
              onChange={(e) => setSelectedSubcategory(e.target.value)}
              disabled={!activeCategoryObj}
              aria-label="Filter by subcategory"
              className="w-full min-h-[42px] px-3 py-2 text-sm font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B] disabled:opacity-50"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                {activeCategoryObj
                  ? `All ${activeCategoryObj.name} Subcategories`
                  : 'Pick a Category for Subcategories'}
              </option>
              {activeCategoryObj?.subcategories.map((sub) => (
                <option key={sub} value={sub} className="bg-[#101114] text-[#D5D0CB]">
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              aria-expanded={showAdvancedFilters}
              className={`w-full min-h-[42px] px-3.5 py-2 rounded-sm inline-flex items-center justify-center gap-2 font-brand text-xs font-semibold transition-all ${
                showAdvancedFilters || advancedFilterCount > 0
                  ? 'btn-3d-primary'
                  : 'btn-3d-secondary'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>More Filters{advancedFilterCount > 0 ? ` (${advancedFilterCount})` : ''}</span>
              {showAdvancedFilters ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {showAdvancedFilters && (
          <div className="pt-3 border-t border-[#D5D0CB]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              aria-label="Filter by collection"
              className="min-h-[40px] px-3 py-2 text-xs font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                All Collections
              </option>
              {collections.map((col) => (
                <option key={col.id} value={col.id} className="bg-[#101114] text-[#D5D0CB]">
                  {col.title}
                </option>
              ))}
            </select>

            <select
              value={selectedMarketplaceFilter}
              onChange={(e) => setSelectedMarketplaceFilter(e.target.value)}
              aria-label="Filter by marketplace"
              className="min-h-[40px] px-3 py-2 text-xs font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                All Marketplaces
              </option>
              {marketplaces.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#101114] text-[#D5D0CB]">
                  {m.name}
                </option>
              ))}
            </select>

            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              aria-label="Filter by art style"
              className="min-h-[40px] px-3 py-2 text-xs font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                All Art Styles
              </option>
              {styles.map((s) => (
                <option key={s} value={s} className="bg-[#101114] text-[#D5D0CB]">
                  {s}
                </option>
              ))}
            </select>

            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              aria-label="Filter by colour"
              className="min-h-[40px] px-3 py-2 text-xs font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                All Colours
              </option>
              {colors.map((c) => (
                <option key={c} value={c} className="bg-[#101114] text-[#D5D0CB]">
                  {c}
                </option>
              ))}
            </select>

            <select
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value)}
              aria-label="Filter by availability"
              className="min-h-[40px] px-3 py-2 text-xs font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
            >
              <option value="" className="bg-[#101114] text-[#D5D0CB]">
                All Availability
              </option>
              <option value="available" className="bg-[#101114] text-[#D5D0CB]">
                Available
              </option>
              <option value="limited" className="bg-[#101114] text-[#D5D0CB]">
                Limited Edition
              </option>
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="text-xs font-mono-tabular text-[#D5D0CB]/65">
            Showing {visibleProducts.length} of {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'design' : 'designs'}
          </p>

          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-[#D5D0CB]/70">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'newest' | 'featured' | 'popular' | 'alpha')
                }
                className="bg-[#101114] px-2 py-1 rounded-xs border border-[#D5D0CB]/20 font-brand font-semibold text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
              >
                <option value="newest" className="bg-[#101114] text-[#D5D0CB]">
                  Newest
                </option>
                <option value="featured" className="bg-[#101114] text-[#D5D0CB]">
                  Featured
                </option>
                <option value="popular" className="bg-[#101114] text-[#D5D0CB]">
                  Trending
                </option>
                <option value="alpha" className="bg-[#101114] text-[#D5D0CB]">
                  Alphabetical (A–Z)
                </option>
              </select>
            </label>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-brand text-xs font-semibold text-[#D5D0CB] hover:text-[#8D263B] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#8D263B]" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      </ScrollReveal>

      {/* Results Grid or Calm Gallery Empty State */}
      {visibleProducts.length === 0 ? (
        <div className="my-14 p-10 sm:p-14 text-center card-3d-porcelain rounded-sm max-w-2xl mx-auto space-y-4">
          <h2 className="font-editorial text-3xl font-medium text-[#D5D0CB]">
            {products.length === 0
              ? 'New creations are being prepared.'
              : 'No matching designs found.'}
          </h2>
          <p className="text-sm text-[#D5D0CB]/75 leading-relaxed">
            {products.length === 0
              ? "Discover the artistic world of MJSharmii's ArtLab across our curated studio collections."
              : 'Reset active filters to view all published works in the studio catalogue.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {products.length > 0 && hasAnyFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-3d-primary px-6 py-2.5 rounded-sm font-brand text-xs font-semibold"
              >
                View All {products.length} Designs
              </button>
            ) : (
              <Link
                to="/collections"
                className="btn-3d-primary px-6 py-2.5 rounded-sm font-brand text-xs font-semibold"
              >
                Explore Collections
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="btn-3d-secondary px-6 py-2.5 rounded-sm font-brand text-xs font-semibold"
              >
                Upload Products in Admin Studio
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {visibleCount < filteredProducts.length && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="btn-3d-secondary min-h-[44px] px-8 py-3 rounded-sm font-brand text-xs font-semibold"
              >
                Load More Designs
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
