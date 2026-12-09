import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Feather,
  Globe,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import { APP_ICON_IMAGE } from '../data/catalogShowcase';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';
import { OFFICIAL_ARTWORK_GENRES } from '../lib/officialCategories';
import { LanguageCode } from '../types/artlab';
import { AnimatePresence, motion } from 'motion/react';
import { CategoryIcon } from './CategoryIcon';
import { PageTransition, ScrollProgressBar, ScrollReveal, STUDIO_EASE } from './MotionPrimitives';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';

interface SearchSuggestion {
  id: string;
  label: string;
  meta: string;
  to: string;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    language,
    setLanguage,
    t,
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    products,
    categories,
    collections,
    favourites,
    siteSettings,
    toasts,
    dismissToast,
  } = useArtLab();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const categoryBarRef = useRef<HTMLDivElement | null>(null);
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const activeCategorySlug = useMemo(() => {
    if (location.pathname.startsWith('/categories/')) {
      return location.pathname.replace('/categories/', '').split('/')[0] || '';
    }
    if (location.pathname === '/explore') {
      return new URLSearchParams(location.search).get('category') || '';
    }
    return '';
  }, [location.pathname, location.search]);

  const updateScrollButtons = () => {
    const el = categoryBarRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [categories]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const searchSuggestions = useMemo<SearchSuggestion[]>(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];

    const matches: SearchSuggestion[] = [];

    for (const p of products) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        p.categoryName.toLowerCase().includes(q)
      ) {
        matches.push({
          id: `prod-${p.id}`,
          label: p.title,
          meta: `${p.categoryName} · Artwork`,
          to: `/products/${p.slug}`,
        });
      }
      if (matches.length >= 4) break;
    }

    for (const cat of categories) {
      if (
        cat.name.toLowerCase().includes(q) ||
        cat.subcategories.some((s) => s.toLowerCase().includes(q))
      ) {
        matches.push({
          id: `cat-${cat.id}`,
          label: cat.name,
          meta: 'Category',
          to: `/categories/${cat.slug}`,
        });
      }
    }

    for (const genre of OFFICIAL_ARTWORK_GENRES) {
      if (genre.toLowerCase().includes(q)) {
        matches.push({
          id: `genre-${genre}`,
          label: `${genre} Art`,
          meta: 'Type of Art',
          to: `/explore?genre=${encodeURIComponent(genre)}`,
        });
      }
    }

    for (const col of collections) {
      if (col.title.toLowerCase().includes(q)) {
        matches.push({
          id: `col-${col.id}`,
          label: col.title,
          meta: 'Curated Collection',
          to: `/collections/${col.slug}`,
        });
      }
    }

    return matches.slice(0, 7);
  }, [searchTerm, products, categories, collections]);

  const scrollCategoryBar = (direction: 'left' | 'right') => {
    const el = categoryBarRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === 'left' ? -240 : 240, behavior: 'smooth' });
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setDrawerOpen(false);
    setSearchFocused(false);
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const isRouteActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-[#101114] text-[#D5D0CB]">
      <ScrollProgressBar />
      <OfflineIndicator />

      {/* Quiet Editorial Top Bar */}
      {siteSettings.announcementActive && siteSettings.announcementText && (
        <div className="bg-[#172D50] text-[#D5D0CB] border-b border-[#D5D0CB]/15 px-4 py-2 text-center text-[11px] sm:text-xs font-brand tracking-[0.06em]">
          {siteSettings.announcementText}
        </div>
      )}

      {/* Main Midnight Noir Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#101114]/95 backdrop-blur-md border-b border-[#D5D0CB]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-3 lg:gap-6">
          {/* Extreme Top-Left Brand Identity + Mobile Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Studio Navigation"
              className="min-h-[38px] min-w-[38px] rounded-sm inline-flex items-center justify-center border border-[#D5D0CB]/20 bg-[#172D50]/40 text-[#D5D0CB] hover:border-[#8D263B] hover:bg-[#172D50]/70 transition-colors shrink-0 lg:hidden"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-[#D5D0CB]"
            >
              <img
                src={APP_ICON_IMAGE}
                alt="MJSharmii's ArtLab Crest"
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-sm object-contain border border-[#D5D0CB]/25 bg-[#172D50]/40 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col">
                <span className="font-brand text-base sm:text-lg font-bold tracking-[-0.02em] text-[#D5D0CB] whitespace-nowrap leading-none">
                  MJSharmii&apos;s ArtLab
                </span>
                <span className="hidden sm:block font-brand text-[10px] tracking-[0.18em] uppercase text-[#D5D0CB]/65 mt-1">
                  Atelier &amp; Gallery
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Desktop Links */}
          <nav aria-label="Primary Studio Navigation" className="hidden lg:flex items-center gap-6 shrink-0">
            {[
              { to: '/explore', label: 'Explore', active: isRouteActive('/explore') },
              { to: '/categories', label: 'Categories', active: location.pathname.startsWith('/categories') },
              { to: '/collections', label: 'Collections', active: location.pathname.startsWith('/collections') },
              { to: '/marketplaces', label: 'Marketplaces', active: isRouteActive('/marketplaces') },
              { to: '/about', label: 'About', active: isRouteActive('/about') },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`font-brand text-xs tracking-[0.04em] transition-colors whitespace-nowrap py-1 border-b ${
                  item.active
                    ? 'border-[#8D263B] text-[#D5D0CB] font-semibold'
                    : 'border-transparent text-[#D5D0CB]/70 hover:text-[#D5D0CB] hover:border-[#D5D0CB]/30'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Search Bar with Live Suggestions */}
          <div ref={searchWrapperRef} className="hidden md:block relative flex-1 max-w-sm">
            <form
              onSubmit={handleGlobalSearch}
              className="flex items-center rounded-sm border border-[#D5D0CB]/20 bg-[#172D50]/30 focus-within:border-[#8D263B] transition-colors overflow-hidden"
            >
              <Search className="w-3.5 h-3.5 ml-3 text-[#D5D0CB]/65 shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search artwork, stickers, clothing..."
                aria-label="Search artwork, categories, or collections"
                className="w-full px-2.5 py-2 text-xs bg-transparent text-[#D5D0CB] placeholder:text-[#D5D0CB]/55 focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="submit"
                  className="px-3 py-2 text-[11px] font-brand font-semibold bg-[#8D263B] text-[#D5D0CB] hover:brightness-110 transition-all shrink-0"
                >
                  Search
                </button>
              )}
            </form>

            {searchFocused && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#101114] border border-[#D5D0CB]/20 rounded-sm shadow-2xl z-50 divide-y divide-[#D5D0CB]/15">
                {searchSuggestions.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={() => setSearchFocused(false)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-[#172D50]/60 transition-colors"
                  >
                    <span className="font-brand font-medium text-[#D5D0CB] truncate">{item.label}</span>
                    <span className="text-[11px] text-[#D5D0CB]/60 shrink-0">{item.meta}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="hidden xl:inline-flex items-center gap-1.5 rounded-sm border border-[#D5D0CB]/20 bg-[#172D50]/35 px-2.5 py-1.5 hover:border-[#8D263B] transition-colors">
              <Globe className="w-3.5 h-3.5 text-[#8D263B]" aria-hidden="true" />
              <span className="sr-only">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-brand font-medium text-[#D5D0CB] focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-[#101114] text-[#D5D0CB]">
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <PWAInstallButton compact className="hidden sm:inline-flex" />

            <Link
              to="/favourites"
              aria-label={`Saved Favourites (${favourites.length})`}
              className="min-h-[38px] px-2.5 rounded-sm inline-flex items-center justify-center gap-1.5 border border-[#D5D0CB]/20 bg-[#172D50]/35 text-[#D5D0CB] hover:border-[#8D263B] transition-colors whitespace-nowrap shrink-0"
            >
              <Heart className="w-3.5 h-3.5 text-[#8D263B]" aria-hidden="true" />
              <span className="text-xs font-brand font-semibold tabular-nums">{favourites.length}</span>
            </Link>

            <Link
              to="/admin"
              className={`min-h-[38px] px-3 py-1.5 rounded-sm inline-flex items-center gap-1.5 text-xs font-brand font-medium transition-colors whitespace-nowrap shrink-0 border ${
                isAdmin
                  ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B] hover:brightness-110'
                  : 'bg-[#172D50]/35 text-[#D5D0CB] border-[#D5D0CB]/20 hover:border-[#8D263B]'
              }`}
            >
              <ShieldCheck
                className={`w-3.5 h-3.5 ${isAdmin ? 'text-[#D5D0CB]' : 'text-[#8D263B]'}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Studio</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Studio Directory Menu"
              className="hidden lg:inline-flex min-h-[38px] min-w-[38px] rounded-sm items-center justify-center border border-[#D5D0CB]/20 bg-[#172D50]/35 text-[#D5D0CB] hover:border-[#8D263B] transition-colors shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Compact Mobile Search Strip */}
      <div className="md:hidden border-b border-[#D5D0CB]/15 bg-[#101114] px-4 py-2.5">
        <form
          onSubmit={handleGlobalSearch}
          className="flex items-center rounded-sm border border-[#D5D0CB]/20 bg-[#172D50]/30 overflow-hidden focus-within:border-[#8D263B]"
        >
          <Search className="w-4 h-4 ml-3 text-[#D5D0CB]/60 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('search.placeholder')}
            aria-label="Search artwork, stickers, apparel, or collections"
            className="w-full px-2.5 py-2 text-xs bg-transparent text-[#D5D0CB] placeholder:text-[#D5D0CB]/55 focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[36px] px-3.5 bg-[#8D263B] text-[#D5D0CB] text-xs font-brand font-medium shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* 9 Official Categories Editorial Navigation Ribbon */}
      <nav
        aria-label="Official Studio Categories"
        className="border-b border-[#D5D0CB]/15 bg-[#172D50]/35 relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative flex items-center">
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollCategoryBar('left')}
              aria-label="Scroll categories left"
              className="hidden md:inline-flex items-center justify-center h-7 w-7 rounded-sm border border-[#D5D0CB]/20 bg-[#101114] text-[#D5D0CB] hover:border-[#8D263B] mr-2 shrink-0 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <div
            ref={categoryBarRef}
            onScroll={updateScrollButtons}
            className="w-full flex items-center justify-between gap-3 sm:gap-5 overflow-x-auto no-scrollbar"
          >
            {categories.map((cat) => {
              const isActive = activeCategorySlug === cat.slug || activeCategorySlug === cat.id;
              return (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.slug}`}
                  className={`group py-2.5 px-1 inline-flex items-center gap-1.5 text-xs font-brand tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#8D263B] text-[#D5D0CB] font-semibold'
                      : 'border-transparent text-[#D5D0CB]/70 hover:text-[#D5D0CB] hover:border-[#8D263B]/60'
                  }`}
                >
                  <CategoryIcon
                    iconKey={cat.iconKey}
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive ? 'text-[#8D263B]' : 'text-[#D5D0CB]/60 group-hover:text-[#8D263B]'
                    }`}
                  />
                  <span>{cat.name}</span>
                </Link>
              );
            })}
          </div>

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollCategoryBar('right')}
              aria-label="Scroll categories right"
              className="hidden md:inline-flex items-center justify-center h-7 w-7 rounded-sm border border-[#D5D0CB]/20 bg-[#101114] text-[#D5D0CB] hover:border-[#8D263B] ml-2 shrink-0 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </nav>

      {/* Slide-out Boutique Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex justify-start bg-[#101114]/80 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: -36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -36, opacity: 0 }}
              transition={{ duration: 0.28, ease: STUDIO_EASE }}
              className="w-full max-w-md h-full bg-[#101114] border-r border-[#D5D0CB]/20 p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#D5D0CB]/15">
                <div className="flex items-center gap-3">
                  <img
                    src={APP_ICON_IMAGE}
                    alt="MJSharmii's ArtLab"
                    className="h-9 w-9 rounded-sm object-contain border border-[#D5D0CB]/25 bg-[#172D50]/45"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="font-brand text-lg font-bold text-[#D5D0CB] block leading-none">
                      MJSharmii&apos;s ArtLab
                    </span>
                    <span className="font-brand text-[10px] uppercase tracking-[0.16em] text-[#D5D0CB]/60">
                      Contemporary Art Boutique
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-h-[38px] min-w-[38px] rounded-sm inline-flex items-center justify-center border border-[#D5D0CB]/20 bg-[#172D50]/40 text-[#D5D0CB] hover:border-[#8D263B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={handleGlobalSearch}
                className="mt-5 flex items-center rounded-sm border border-[#D5D0CB]/20 bg-[#172D50]/30 focus-within:border-[#8D263B]"
              >
                <Search className="w-4 h-4 ml-3 text-[#D5D0CB]/60 shrink-0" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search artwork, products, collections..."
                  className="w-full px-3 py-2.5 text-sm bg-transparent text-[#D5D0CB] placeholder:text-[#D5D0CB]/55 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-brand font-semibold text-[#D5D0CB] hover:text-[#8D263B]"
                >
                  Go
                </button>
              </form>

              <div className="mt-6 space-y-1">
                <p className="text-[11px] font-brand font-semibold uppercase tracking-[0.2em] text-[#D5D0CB]/60 mb-2.5">
                  Gallery Wings
                </p>

                {[
                  { to: '/', label: 'Home', active: isRouteActive('/') },
                  { to: '/explore', label: 'Explore All Designs', active: isRouteActive('/explore') },
                  { to: '/collections', label: 'Curated Collections', active: location.pathname.startsWith('/collections') },
                  { to: '/new-arrivals', label: 'New Arrivals', active: isRouteActive('/new-arrivals') },
                  { to: '/featured', label: 'Featured Artwork', active: isRouteActive('/featured') },
                  { to: '/trending', label: 'Trending Creations', active: isRouteActive('/trending') },
                  { to: '/marketplaces', label: 'Marketplace Directory', active: isRouteActive('/marketplaces') },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between py-2.5 px-3 rounded-sm text-sm font-brand transition-colors ${
                      item.active
                        ? 'bg-[#8D263B] text-[#D5D0CB] font-medium'
                        : 'text-[#D5D0CB]/85 hover:bg-[#172D50]/55 hover:text-[#D5D0CB]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                ))}

                <div className="pt-4 pb-1">
                  <p className="px-3 pb-1.5 text-[11px] font-brand uppercase tracking-[0.16em] text-[#D5D0CB]/60 font-semibold">
                    9 Official Categories
                  </p>
                  <div className="space-y-0.5">
                    {categories.map((cat) => {
                      const catActive = activeCategorySlug === cat.slug;
                      return (
                        <Link
                          key={cat.id}
                          to={`/categories/${cat.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className={`flex items-center gap-2.5 py-2 px-3 rounded-sm text-sm font-brand transition-colors ${
                            catActive
                              ? 'bg-[#8D263B] text-[#D5D0CB]'
                              : 'text-[#D5D0CB]/85 hover:bg-[#172D50]/55 hover:text-[#D5D0CB]'
                          }`}
                        >
                          <CategoryIcon
                            iconKey={cat.iconKey}
                            className={`w-4 h-4 shrink-0 ${catActive ? 'text-[#D5D0CB]' : 'text-[#8D263B]'}`}
                          />
                          <span>{cat.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <Link
                  to="/favourites"
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-sm text-sm font-brand transition-colors ${
                    isRouteActive('/favourites')
                      ? 'bg-[#8D263B] text-[#D5D0CB]'
                      : 'text-[#D5D0CB]/85 hover:bg-[#172D50]/55 hover:text-[#D5D0CB]'
                  }`}
                >
                  <span>Saved Favourites ({favourites.length})</span>
                  <Heart className="w-4 h-4 text-[#8D263B]" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 pt-5 border-t border-[#D5D0CB]/15 space-y-1">
                <p className="text-[11px] font-brand font-semibold uppercase tracking-[0.2em] text-[#D5D0CB]/60 mb-2.5">
                  Studio &amp; Information
                </p>
                {[
                  { to: '/about', label: 'About the Artist' },
                  { to: '/contact', label: 'Contact & Enquiries' },
                  { to: '/faq', label: 'FAQ' },
                  { to: '/privacy', label: 'Privacy Policy' },
                  { to: '/account', label: 'Account & Preferences' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`block py-2 px-3 rounded-sm text-sm font-brand transition-colors ${
                      isRouteActive(item.to)
                        ? 'bg-[#8D263B] font-semibold text-[#D5D0CB]'
                        : 'text-[#D5D0CB]/80 hover:text-[#D5D0CB] hover:bg-[#172D50]/55'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 py-2.5 px-3 text-sm font-brand font-semibold text-[#D5D0CB] hover:bg-[#172D50]/55 rounded-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-[#8D263B]" />
                  <span>Admin Studio</span>
                </Link>
              </div>

              <div className="mt-5 pt-4 border-t border-[#D5D0CB]/15 flex items-center justify-between">
                <span className="text-xs font-brand font-medium text-[#D5D0CB]/65">Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  aria-label="Select Interface Language"
                  className="px-3 py-1.5 rounded-sm text-xs bg-[#172D50]/45 border border-[#D5D0CB]/20 text-[#D5D0CB]"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code} className="bg-[#101114] text-[#D5D0CB]">
                      {lang.nativeLabel} — {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#D5D0CB]/15 space-y-4">
              <PWAInstallButton className="w-full justify-center" />
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-brand font-semibold truncate text-[#D5D0CB]">
                      {user.displayName || 'ArtLab Member'}
                    </p>
                    <p className="text-xs text-[#D5D0CB]/60 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      signOutUser();
                      setDrawerOpen(false);
                    }}
                    className="px-4 py-2 text-xs font-brand font-semibold rounded-sm border border-[#D5D0CB]/25 bg-[#172D50]/50 text-[#D5D0CB] hover:border-[#8D263B] whitespace-nowrap shrink-0 transition-colors"
                  >
                    {t('common.signOut')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    signInWithGoogle();
                    setDrawerOpen(false);
                  }}
                  className="w-full min-h-[42px] rounded-sm inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-brand font-semibold bg-[#8D263B] text-[#D5D0CB] hover:brightness-110 transition-all"
                >
                  <UserIcon className="w-4 h-4 text-[#D5D0CB]" />
                  <span>{t('common.signInGoogle')}</span>
                </button>
              )}
              <p className="font-quote text-sm text-[#D5D0CB]/70 flex items-center gap-2">
                <Feather className="w-3.5 h-3.5 text-[#8D263B]" aria-hidden="true" />
                <span>Where Imagination Becomes Art.</span>
              </p>
            </div>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Main Page Canvas */}
      <main className="flex-1">
        <PageTransition routeKey={location.pathname}>{children}</PageTransition>
      </main>

      {/* Midnight Noir Luxury Footer */}
      <footer className="bg-gradient-to-b from-[#172D50]/25 via-[#101114] to-[#101114] text-[#D5D0CB] border-t border-[#D5D0CB]/18">
        <ScrollReveal yOffset={20} scaleFrom={1}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#D5D0CB]/15">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={APP_ICON_IMAGE}
                  alt="MJSharmii's ArtLab"
                  className="h-11 w-11 rounded-sm object-contain border border-[#D5D0CB]/25 bg-[#172D50]/45"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <p className="font-brand text-xl font-bold text-[#D5D0CB] leading-tight">
                    MJSharmii&apos;s ArtLab
                  </p>
                  <p className="font-quote text-sm text-[#D5D0CB]/75">
                    Where Imagination Becomes Art.
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#D5D0CB]/65 leading-relaxed max-w-sm">
                Independent creative art boutique founded by M.J. Mujesh Dharshan in Tamil Nadu, India—presenting original illustrations and curated design merchandise across international partner marketplaces.
              </p>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-brand text-xs font-semibold uppercase tracking-[0.18em] text-[#D5D0CB] mb-4">
                Categories
              </h3>
              <ul className="grid grid-cols-1 gap-2 text-sm text-[#D5D0CB]/65">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/categories/${cat.slug}`}
                      className="hover:text-[#D5D0CB] transition-colors"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-brand text-xs font-semibold uppercase tracking-[0.18em] text-[#D5D0CB] mb-4">
                Collections &amp; Marketplaces
              </h3>
              <ul className="space-y-2 text-sm text-[#D5D0CB]/65">
                {collections.slice(0, 4).map((col) => (
                  <li key={col.id}>
                    <Link to={`/collections/${col.slug}`} className="hover:text-[#D5D0CB] transition-colors">
                      {col.title}
                    </Link>
                  </li>
                ))}
                <li className="pt-2 border-t border-[#D5D0CB]/15">
                  <Link to="/marketplaces" className="text-[#D5D0CB] hover:text-[#8D263B] transition-colors font-medium">
                    Marketplace Directory &rarr;
                  </Link>
                </li>
                <li>
                  <a
                    href="https://www.redbubble.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#D5D0CB] transition-colors"
                  >
                    <span>Redbubble</span>
                    <ArrowUpRight className="w-3 h-3 text-[#8D263B]" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.etsy.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#D5D0CB] transition-colors"
                  >
                    <span>Etsy</span>
                    <ArrowUpRight className="w-3 h-3 text-[#8D263B]" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.pinterest.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#D5D0CB] transition-colors"
                  >
                    <span>Pinterest</span>
                    <ArrowUpRight className="w-3 h-3 text-[#8D263B]" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-brand text-xs font-semibold uppercase tracking-[0.18em] text-[#D5D0CB] mb-4">
                Studio
              </h3>
              <ul className="space-y-2 text-sm text-[#D5D0CB]/65">
                <li><Link to="/about" className="hover:text-[#D5D0CB] transition-colors">About the Artist</Link></li>
                <li><Link to="/contact" className="hover:text-[#D5D0CB] transition-colors">Contact</Link></li>
                <li><Link to="/faq" className="hover:text-[#D5D0CB] transition-colors">FAQ</Link></li>
                <li><Link to="/privacy" className="hover:text-[#D5D0CB] transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-[#D5D0CB] transition-colors">Terms of Service</Link></li>
                <li><Link to="/copyright" className="hover:text-[#D5D0CB] transition-colors">Copyright Policy</Link></li>
                <li><Link to="/affiliate-disclosure" className="hover:text-[#D5D0CB] transition-colors">Marketplace Notice</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#D5D0CB]/55">
            <p>
              &copy; {new Date().getFullYear()} MJSharmii&apos;s ArtLab. Founded by M.J. Mujesh Dharshan, Tamil Nadu, India.
            </p>
            <p>
              External partner storefronts independently manage checkout, fulfilment, and global delivery.
            </p>
          </div>
        </div>
        </ScrollReveal>
      </footer>

      {/* Toast Feedback */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto rounded-sm flex items-center justify-between gap-3 px-4 py-3 text-xs font-brand bg-[#172D50] text-[#D5D0CB] border border-[#8D263B] shadow-2xl"
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#D5D0CB] hover:text-[#8D263B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
