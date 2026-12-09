import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Search,
} from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import { CategoryIcon, getCategoryAuraPalette } from '../components/CategoryIcon';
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

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 0) return 0;
  let diff = (index - activeIndex) % total;
  if (diff < 0) diff += total;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  return diff;
}

export const CategoriesPage: React.FC = () => {
  const { categories, products } = useArtLab();
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedSubCatId, setExpandedSubCatId] = useState<string | null>(null);
  const [viewportMode, setViewportMode] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const dragStartX = useRef<number | null>(null);

  usePageSeo({
    title: 'Explore Categories',
    description:
      "Browse all 9 official product categories at MJSharmii's ArtLab: Clothing, Stickers, Phone Cases, Wall Art, Home & Living, Kids & Babies, Accessories, Stationery & Office, and Gifts.",
  });

  useEffect(() => {
    const syncViewport = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportMode('mobile');
      else if (w < 1024) setViewportMode('tablet');
      else setViewportMode('desktop');
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  const totalCards = categories.length;

  const flipNext = useCallback(() => {
    if (totalCards === 0) return;
    setExpandedSubCatId(null);
    setActiveIndex((prev) => (prev + 1) % totalCards);
  }, [totalCards]);

  const flipPrev = useCallback(() => {
    if (totalCards === 0) return;
    setExpandedSubCatId(null);
    setActiveIndex((prev) => (prev - 1 + totalCards) % totalCards);
  }, [totalCards]);

  const selectCardIndex = useCallback((idx: number) => {
    setExpandedSubCatId(null);
    setActiveIndex(idx);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        flipNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flipPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipNext, flipPrev]);

  const activeCategory = categories[activeIndex];

  const getDeckCardStyle = (offset: number): React.CSSProperties => {
    const abs = Math.abs(offset);
    const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;

    const xUnit = viewportMode === 'mobile' ? 68 : viewportMode === 'tablet' ? 128 : 176;
    const xOuterAdjust =
      abs === 0
        ? 0
        : abs === 1
        ? xUnit
        : abs === 2
        ? xUnit * 1.85
        : abs === 3
        ? xUnit * 2.52
        : xUnit * 2.95;

    const translateX = sign * xOuterAdjust;
    const translateY =
      abs === 0 ? 0 : abs === 1 ? 24 : abs === 2 ? 68 : abs === 3 ? 122 : 172;
    const scale =
      abs === 0 ? 1 : abs === 1 ? 0.9 : abs === 2 ? 0.8 : abs === 3 ? 0.7 : 0.6;
    const rotateZ =
      abs === 0 ? 0 : sign * (abs === 1 ? 13 : abs === 2 ? 23 : abs === 3 ? 31 : 37);
    const rotateY = abs === 0 ? 0 : -sign * Math.min(26, abs * 10);
    const zIndex = 40 - abs * 8;
    const opacity = abs <= 2 ? 1 : abs === 3 ? 0.86 : 0.6;

    return {
      transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale}) rotateZ(${rotateZ}deg) rotateY(${rotateY}deg)`,
      zIndex,
      opacity,
      transformOrigin: 'center bottom',
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <ScrollReveal className="pb-6 border-b border-[#D5D0CB]/18 flex flex-col md:flex-row md:items-end justify-between gap-4 relative">
        <div>
          <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B] mb-2">
            Interactive Studio Deck
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
            9 Official Studio Categories
          </h1>
          <p className="mt-2.5 text-base text-[#D5D0CB]/75 max-w-2xl leading-relaxed">
            Flip through all nine curated categories next to next, or tap any card in the fanned deck to bring it forward.
          </p>
        </div>

        {activeCategory && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={flipPrev}
              aria-label="Previous category card"
              className="btn-3d-secondary h-11 w-11 rounded-full inline-flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-4 py-2 rounded-full panel-3d-recessed font-mono-tabular text-xs font-semibold text-[#D5D0CB] whitespace-nowrap">
              {String(activeIndex + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')} ·{' '}
              {activeCategory.name}
            </div>
            <button
              type="button"
              onClick={flipNext}
              aria-label="Next category card"
              className="btn-3d-primary h-11 w-11 rounded-full inline-flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5 text-[#D5D0CB]" />
            </button>
          </div>
        )}
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      {/* 3D Fanned Card Deck Stage */}
      <ScrollReveal yOffset={24}>
      <div
        className="relative mt-8 overflow-hidden select-none touch-pan-y"
        style={{ perspective: '1600px' }}
        onPointerDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (dragStartX.current === null) return;
          const deltaX = e.clientX - dragStartX.current;
          dragStartX.current = null;
          if (Math.abs(deltaX) > 45) {
            if (deltaX < 0) flipNext();
            else flipPrev();
          }
        }}
        onPointerCancel={() => {
          dragStartX.current = null;
        }}
      >
        <div className="relative mx-auto h-[500px] sm:h-[530px] w-full flex items-start justify-center pt-6">
          {categories.map((cat, idx) => {
            const offset = getCircularOffset(idx, activeIndex, totalCards);
            const isActive = offset === 0;
            const aura = getCategoryAuraPalette(cat.id);
            const matchingCount = products.filter(
              (p) => resolveProductCategory(p).categoryId === cat.id
            ).length;

            const isSubExpanded = isActive && expandedSubCatId === cat.id;
            const visibleSubcategories = isSubExpanded
              ? cat.subcategories
              : cat.subcategories.slice(0, 5);
            const hiddenCount = Math.max(0, cat.subcategories.length - 5);

            return (
              <div
                key={cat.id}
                onClick={() => {
                  if (!isActive) selectCardIndex(idx);
                }}
                style={getDeckCardStyle(offset)}
                className={`absolute w-[290px] sm:w-[345px] min-h-[430px] rounded-[28px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'cursor-default shadow-[0_34px_70px_-18px_rgba(0,0,0,0.88),0_14px_30px_-10px_rgba(141,38,59,0.34)]'
                    : 'cursor-pointer shadow-[0_20px_42px_-16px_rgba(0,0,0,0.72)] hover:brightness-110'
                }`}
              >
                <div
                  className={`category-aura-card w-full min-h-[430px] flex flex-col justify-between p-6 ${
                    isActive
                      ? 'border-[#8D263B]'
                      : 'border-[#D5D0CB]/20'
                  }`}
                >
                  {/* Ambient Luminous Aura Glows */}
                  <div
                    aria-hidden="true"
                    className="aura-orb-primary pointer-events-none absolute -left-16 -bottom-16 w-72 h-72 rounded-full blur-2xl"
                    style={{ background: aura.leftOrb }}
                  />
                  <div
                    aria-hidden="true"
                    className="aura-orb-secondary pointer-events-none absolute left-1/4 -top-12 w-72 h-72 rounded-full blur-2xl"
                    style={{ background: aura.centerOrb }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 rounded-full blur-xl"
                    style={{ background: aura.rightRim }}
                  />

                  {/* Top Row: Circular Glossy Medallion + Count Badge */}
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2 mb-5">
                      <span
                        className="h-14 w-14 rounded-full inline-flex items-center justify-center border border-[#D5D0CB]/30 shadow-[0_10px_24px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(213,208,203,0.3)] shrink-0"
                        style={{ background: aura.emblemBg }}
                      >
                        <CategoryIcon
                          iconKey={cat.iconKey}
                          className={`w-6 h-6 ${aura.emblemText}`}
                        />
                      </span>

                      <span className="px-3 py-1 rounded-full bg-[#101114]/75 border border-[#D5D0CB]/30 backdrop-blur-xs text-[10px] sm:text-[11px] text-[#D5D0CB] font-mono-tabular font-medium tracking-tight shrink-0">
                        {cat.subcategories.length} Styles · {matchingCount}{' '}
                        {matchingCount === 1 ? 'Design' : 'Designs'}
                      </span>
                    </div>

                    <h2 className="font-editorial text-2xl sm:text-[30px] font-medium text-[#D5D0CB] leading-tight">
                      {cat.name}
                    </h2>

                    <p className="mt-2 text-xs sm:text-sm text-[#D5D0CB]/75 leading-relaxed line-clamp-3">
                      {cat.description}
                    </p>
                  </div>

                  {/* Subcategory Glass Pills + Deck Actions */}
                  <div className="relative z-10 mt-5 space-y-4">
                    <div
                      className={`flex flex-wrap gap-1.5 ${
                        isSubExpanded ? 'max-h-[120px] overflow-y-auto pr-1' : ''
                      }`}
                    >
                      {visibleSubcategories.map((sub) =>
                        isActive ? (
                          <Link
                            key={sub}
                            to={`/explore?category=${encodeURIComponent(cat.id)}&sub=${encodeURIComponent(sub)}`}
                            className="category-aura-pill px-2.5 py-1 rounded-full text-[11px] font-brand font-medium whitespace-nowrap"
                          >
                            {sub}
                          </Link>
                        ) : (
                          <span
                            key={sub}
                            className="category-aura-pill px-2.5 py-1 rounded-full text-[11px] font-brand font-medium whitespace-nowrap pointer-events-none"
                          >
                            {sub}
                          </span>
                        )
                      )}
                      {isActive && hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedSubCatId(isSubExpanded ? null : cat.id);
                          }}
                          className="category-aura-pill px-2.5 py-1 rounded-full text-[11px] font-brand font-semibold text-[#D5D0CB] inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>{isSubExpanded ? 'Less' : `+${hiddenCount} More`}</span>
                          {isSubExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-[#D5D0CB]/18 flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#D5D0CB]/55">
                        Card {String(cat.displayOrder).padStart(2, '0')} / 09
                      </span>

                      {isActive ? (
                        <Link
                          to={`/categories/${cat.slug}`}
                          className="btn-3d-primary px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 font-brand text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Enter {cat.name}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <span className="font-brand text-[11px] font-semibold text-[#8D263B]">
                          Tap to Flip &rarr;
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tactile Next-to-Next Controls & All 9 Quick-Flip Deck Selector */}
      <div className="mt-4 flex flex-col items-center gap-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={flipPrev}
            className="btn-3d-secondary px-5 py-2.5 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4 text-[#D5D0CB]" />
            <span>Previous Card</span>
          </button>
          <button
            type="button"
            onClick={flipNext}
            className="btn-3d-primary px-5 py-2.5 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold"
          >
            <span>Next Card</span>
            <ChevronRight className="w-4 h-4 text-[#D5D0CB]" />
          </button>
        </div>

        <div className="w-full pt-5 border-t border-[#D5D0CB]/18 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCardIndex(idx)}
                className={`px-3.5 py-2 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold transition-all ${
                  isCurrent ? 'btn-3d-primary' : 'btn-3d-secondary'
                }`}
              >
                <CategoryIcon
                  iconKey={cat.iconKey}
                  className={`w-3.5 h-3.5 ${isCurrent ? 'text-[#D5D0CB]' : 'text-[#D5D0CB]/75'}`}
                />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
      </ScrollReveal>
    </div>
  );
};

export const CategoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, collections, products } = useArtLab();

  const category = useMemo(
    () => categories.find((c) => c.slug === slug || c.id === slug),
    [categories, slug]
  );

  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [keyword, setKeyword] = useState('');

  const categoryProducts = useMemo(() => {
    if (!category) return [];
    return products.filter((p) => resolveProductCategory(p).categoryId === category.id);
  }, [products, category]);

  const filteredProducts = useMemo(() => {
    let list = [...categoryProducts];
    if (selectedSubcategory) {
      list = list.filter((p) => p.subcategory.toLowerCase() === selectedSubcategory.toLowerCase());
    }
    if (selectedGenre) {
      list = list.filter((p) =>
        parseProductGenres(p.artGenre, p.artGenres).some(
          (g) => g.toLowerCase() === selectedGenre.toLowerCase()
        )
      );
    }
    const q = keyword.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [categoryProducts, selectedSubcategory, selectedGenre, keyword]);

  const relatedCollections = useMemo(() => collections.slice(0, 3), [collections]);

  usePageSeo({
    title: category ? `${category.name} — Curated Category` : 'Category Showcase',
    description: category?.description || "Explore curated studio works at MJSharmii's ArtLab.",
  });

  if (!category) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <h1 className="font-editorial text-4xl font-medium text-[#D5D0CB]">Category Not Found</h1>
        <Link
          to="/categories"
          className="btn-3d-primary inline-block px-6 py-3 rounded-sm font-brand text-xs font-semibold"
        >
          Browse All 9 Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#101114] text-[#D5D0CB]">
      {/* Category Editorial Header (Clean, image-free) */}
      <section className="border-b border-[#D5D0CB]/18 bg-gradient-to-b from-[#172D50]/35 to-[#101114]">
        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="mb-6">
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 font-brand text-xs font-semibold text-[#D5D0CB]/70 hover:text-[#8D263B] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All 9 Categories</span>
            </Link>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2.5 font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D5D0CB]/75">
              <CategoryIcon iconKey={category.iconKey} className="w-4 h-4 text-[#8D263B]" />
              <span>Department #{category.displayOrder}</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
              {category.name}
            </h1>
            <p className="text-base text-[#D5D0CB]/80 leading-relaxed max-w-2xl">
              {category.description}
            </p>
            <p className="font-mono-tabular text-xs text-[#D5D0CB]/60">
              {categoryProducts.length} Published {categoryProducts.length === 1 ? 'Work' : 'Works'} ·{' '}
              {category.subcategories.length} Subcategories
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* Subcategory Navigation + Search & Genre Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ScrollReveal className="pb-6 border-b border-[#D5D0CB]/18 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubcategory('')}
              className={`px-3.5 py-1.5 font-brand text-xs border transition-colors ${
                !selectedSubcategory
                  ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B]'
                  : 'bg-[#172D50]/45 text-[#D5D0CB] border-[#D5D0CB]/20 hover:border-[#8D263B]'
              }`}
            >
              {category.id === 'kids-babies' ? 'All Kids Clothes' : `All ${category.name}`}
            </button>
            {category.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(selectedSubcategory === sub ? '' : sub)}
                className={`px-3.5 py-1.5 font-brand text-xs border transition-colors ${
                  selectedSubcategory === sub
                    ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B]'
                    : 'bg-[#172D50]/45 text-[#D5D0CB] border-[#D5D0CB]/20 hover:border-[#8D263B]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
            <div className="md:col-span-6 flex items-center rounded-sm border border-[#D5D0CB]/20 bg-[#172D50]/35 px-3 focus-within:border-[#8D263B]">
              <Search className="w-4 h-4 text-[#D5D0CB]/60 shrink-0" />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={`Search within ${category.name}...`}
                aria-label={`Search within ${category.name}`}
                className="w-full px-2.5 py-2.5 text-sm bg-transparent text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 focus:outline-none"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                aria-label="Filter by type of art"
                className="w-full min-h-[42px] px-3 py-2 text-sm font-brand rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
              >
                <option value="" className="bg-[#101114] text-[#D5D0CB]">
                  All Types of Art
                </option>
                {OFFICIAL_ARTWORK_GENRES.map((g) => (
                  <option key={g} value={g} className="bg-[#101114] text-[#D5D0CB]">
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 flex items-center justify-end">
              <Link
                to={`/explore?category=${encodeURIComponent(category.id)}`}
                className="font-brand text-xs font-semibold text-[#D5D0CB] hover:text-[#8D263B] transition-colors"
              >
                Open Full Filter &rarr;
              </Link>
            </div>
          </div>
          </ScrollReveal>

        {/* Category Product Showcase Grid */}
        <div className="mt-10">
          {filteredProducts.length === 0 ? (
            <ScrollReveal className="p-12 text-center panel-3d-recessed rounded-sm max-w-2xl mx-auto space-y-3">
              <h2 className="font-editorial text-3xl font-medium text-[#D5D0CB]">
                New creations are being prepared.
              </h2>
              <p className="text-sm text-[#D5D0CB]/75">
                Discover the artistic world of MJSharmii&apos;s ArtLab across {category.name}.
              </p>
              <Link
                to="/collections"
                className="btn-3d-primary inline-block mt-3 px-6 py-2.5 rounded-sm font-brand text-xs font-semibold"
              >
                Explore Collections
              </Link>
            </ScrollReveal>
          ) : (
            <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ScrollStaggerItem key={product.id}>
                  <ProductCard product={product} />
                </ScrollStaggerItem>
              ))}
            </ScrollStaggerGroup>
          )}
        </div>

        {/* Related Curated Collections */}
        <section className="mt-20 pt-12 border-t border-[#D5D0CB]/18">
          <ScrollReveal className="flex items-end justify-between mb-8">
            <h2 className="font-editorial text-3xl font-medium text-[#D5D0CB]">
              Related Collections
            </h2>
            <Link to="/collections" className="font-brand text-xs font-semibold text-[#D5D0CB] hover:text-[#8D263B] transition-colors">
              All Collections &rarr;
            </Link>
          </ScrollReveal>
          <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedCollections.map((col, idx) => {
              const isDark = idx === 1;
              return (
                <ScrollStaggerItem key={col.id}>
                  <Link
                    to={`/collections/${col.slug}`}
                    className={`group rounded-sm overflow-hidden flex flex-col justify-between transition-all text-[#D5D0CB] h-full ${
                      isDark ? 'card-3d-obsidian' : 'card-3d-porcelain'
                    }`}
                  >
                    <div className="h-1 w-full bg-gradient-to-r from-[#172D50] via-[#8D263B] to-[#172D50]" />
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-xs font-mono-tabular text-[10px] uppercase tracking-[0.16em] medallion-3d font-semibold ${
                            isDark ? 'medallion-crimson' : 'medallion-sage'
                          }`}
                        >
                          Exhibition {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-editorial text-xl font-medium mt-3 text-[#D5D0CB] group-hover:text-[#8D263B] transition-colors">
                          {col.title}
                        </h3>
                        <p className="mt-2 text-xs line-clamp-2 leading-relaxed text-[#D5D0CB]/70">
                          {col.description}
                        </p>
                      </div>
                      <span className="font-brand text-xs font-semibold pt-3 border-t border-[#D5D0CB]/15 text-[#D5D0CB] group-hover:text-[#8D263B] transition-colors">
                        Enter Collection &rarr;
                      </span>
                    </div>
                  </Link>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>
        </section>
      </section>
    </div>
  );
};
