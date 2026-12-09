import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  ShoppingBag,
} from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import { RuleDraw, ScrollReveal, STUDIO_EASE } from '../components/MotionPrimitives';
import {
  FEATURED_HALL_ART_IMAGE,
  FEATURED_MUSE_ART_IMAGE,
  FEATURED_SAMURAI_ART_IMAGE,
  GALLERY_HERO_ART_IMAGE,
} from '../data/catalogShowcase';
import { usePageSeo } from '../lib/seo';

const MARKETPLACE_BANNER_ARTWORKS = [
  GALLERY_HERO_ART_IMAGE,
  FEATURED_MUSE_ART_IMAGE,
  FEATURED_HALL_ART_IMAGE,
  FEATURED_SAMURAI_ART_IMAGE,
];

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 0) return 0;
  let diff = (index - activeIndex) % total;
  if (diff < 0) diff += total;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  return diff;
}

export const MarketplaceDirectoryPage: React.FC = () => {
  const { marketplaces } = useArtLab();
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportMode, setViewportMode] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const dragStartX = useRef<number | null>(null);

  usePageSeo({
    title: 'Marketplace Directory',
    description:
      "Discover verified partner marketplaces where MJSharmii's ArtLab artwork and merchandise can be browsed, pinned, and ordered internationally.",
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

  const totalCards = marketplaces.length;
  const safeActiveIndex = totalCards > 0 ? activeIndex % totalCards : 0;

  const stepNext = useCallback(() => {
    if (totalCards <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalCards);
  }, [totalCards]);

  const stepPrev = useCallback(() => {
    if (totalCards <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalCards) % totalCards);
  }, [totalCards]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepNext, stepPrev]);

  const activeMarketplace = marketplaces[safeActiveIndex];

  const getCascadeTransform = (offset: number) => {
    const abs = Math.abs(offset);
    const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;

    const xUnit = viewportMode === 'mobile' ? 76 : viewportMode === 'tablet' ? 155 : 228;
    const x =
      abs === 0 ? 0 : abs === 1 ? sign * xUnit : sign * Math.round(xUnit * 1.72);
    const y = abs === 0 ? 0 : abs === 1 ? 28 : 56;
    const scale = abs === 0 ? 1 : abs === 1 ? 0.88 : 0.76;
    const rotateY = abs === 0 ? 0 : -sign * (abs === 1 ? 10 : 16);
    const opacity = abs === 0 ? 1 : abs === 1 ? 0.88 : 0.68;
    const zIndex = 40 - abs * 10;

    return { x, y, scale, rotateY, opacity, zIndex };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/18 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold mb-2">
            External Storefronts &amp; Discovery
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
            Marketplace Directory
          </h1>
          <p className="mt-3 text-base text-[#D5D0CB]/75 max-w-2xl leading-relaxed">
            MJSharmii&apos;s ArtLab operates strictly as an independent artistic showcase. Orders, production, and international delivery are fulfilled directly through these trusted partner platforms.
          </p>
        </div>

        {activeMarketplace && totalCards > 1 && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={stepPrev}
              aria-label="Previous marketplace"
              className="btn-3d-secondary h-11 w-11 rounded-full inline-flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-4 py-2 rounded-full panel-3d-recessed font-mono-tabular text-xs font-semibold text-[#D5D0CB] whitespace-nowrap">
              {String(safeActiveIndex + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')} ·{' '}
              {activeMarketplace.name}
            </div>
            <button
              type="button"
              onClick={stepNext}
              aria-label="Next marketplace"
              className="btn-3d-primary h-11 w-11 rounded-full inline-flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5 text-[#D5D0CB]" />
            </button>
          </div>
        )}

        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      {/* Cascading 3D Overlapping Depth Deck */}
      <ScrollReveal yOffset={24}>
        <div
          className="relative overflow-hidden select-none touch-pan-y py-4"
          style={{ perspective: '1600px' }}
          onPointerDown={(e) => {
            dragStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (dragStartX.current === null) return;
            const deltaX = e.clientX - dragStartX.current;
            dragStartX.current = null;
            if (Math.abs(deltaX) > 45) {
              if (deltaX < 0) stepNext();
              else stepPrev();
            }
          }}
          onPointerCancel={() => {
            dragStartX.current = null;
          }}
        >
          <div className="relative mx-auto h-[545px] sm:h-[580px] w-full flex items-start justify-center pt-2">
            {marketplaces.map((mkt, idx) => {
              const offset = getCircularOffset(idx, safeActiveIndex, totalCards);
              const isActive = offset === 0;
              const isDiscovery = mkt.marketplaceType === 'discovery';
              const { x, y, scale, rotateY, opacity, zIndex } = getCascadeTransform(offset);
              const bannerSrc =
                MARKETPLACE_BANNER_ARTWORKS[idx % MARKETPLACE_BANNER_ARTWORKS.length];

              return (
                <motion.article
                  key={mkt.id}
                  onClick={() => {
                    if (!isActive) setActiveIndex(idx);
                  }}
                  initial={false}
                  animate={{ x, y, scale, rotateY, opacity }}
                  transition={{ duration: 0.56, ease: STUDIO_EASE }}
                  style={{
                    zIndex,
                    transformOrigin: 'center top',
                    transformStyle: 'preserve-3d',
                  }}
                  className={`absolute w-[292px] sm:w-[336px] rounded-[26px] overflow-hidden border bg-[#131926] flex flex-col ${
                    isActive
                      ? 'border-[#8D263B] cursor-default shadow-[0_34px_70px_-18px_rgba(0,0,0,0.92),0_14px_30px_-10px_rgba(141,38,59,0.34)]'
                      : 'border-[#D5D0CB]/22 cursor-pointer shadow-[0_22px_44px_-16px_rgba(0,0,0,0.82)] hover:brightness-110'
                  }`}
                >
                  {/* Top Artwork Stage with Curved Arch Cutout */}
                  <div className="relative h-[205px] sm:h-[220px] w-full overflow-hidden bg-[#101114] shrink-0">
                    <img
                      src={bannerSrc}
                      alt={`${mkt.name} visual showcase`}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-700"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#101114]/90 via-[#172D50]/35 to-[#101114]/25"
                    />

                    {/* Top Row Corner Tag & Medallion */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
                      <span className="px-2.5 py-1 rounded-xs bg-[#101114]/80 border border-[#D5D0CB]/25 font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#D5D0CB]">
                        0{idx + 1} · {isDiscovery ? 'Discovery' : 'Storefront'}
                      </span>
                      <span
                        className={`h-9 w-9 rounded-full inline-flex items-center justify-center medallion-3d ${
                          isDiscovery ? 'medallion-sage' : 'medallion-crimson'
                        }`}
                      >
                        {isDiscovery ? (
                          <Compass className="w-4 h-4 text-[#D5D0CB]" aria-hidden="true" />
                        ) : (
                          <ShoppingBag className="w-4 h-4 text-[#D5D0CB]" aria-hidden="true" />
                        )}
                      </span>
                    </div>

                    {/* Curved Arch Divider matching reference cascade card silhouette */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 400 34"
                      preserveAspectRatio="none"
                      className="absolute -bottom-[1px] left-0 w-full h-7 pointer-events-none"
                    >
                      <path
                        d="M0,6 Q200,38 400,6 L400,34 L0,34 Z"
                        fill="#131926"
                      />
                    </svg>
                  </div>

                  {/* Card Lower Architectural Surface */}
                  <div className="px-6 pt-1 pb-6 flex-1 flex flex-col justify-between gap-4 bg-gradient-to-b from-[#131926] via-[#121722] to-[#101114]">
                    <div className="space-y-3">
                      <div>
                        <h2 className="font-editorial text-2xl sm:text-[30px] font-medium text-[#D5D0CB] leading-tight">
                          {mkt.name}
                        </h2>
                        <p className="mt-1 inline-flex items-center gap-1.5 font-brand text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8D263B]">
                          {isDiscovery ? (
                            <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {isDiscovery
                              ? 'Visual Discovery Archive'
                              : 'Official Print & Merch Store'}
                          </span>
                        </p>
                      </div>

                      <div>
                        <p className="font-brand text-[10px] uppercase tracking-[0.18em] text-[#D5D0CB]/55 font-semibold mb-1">
                          Description
                        </p>
                        <p className="text-xs sm:text-[13px] text-[#D5D0CB]/80 leading-relaxed line-clamp-3">
                          {mkt.description ||
                            `Official external destination for MJSharmii's ArtLab listings on ${mkt.name}.`}
                        </p>
                      </div>

                      {/* Unboxed 3-Column Tabular Spec Grid */}
                      <dl className="grid grid-cols-3 gap-2 pt-3 pb-3 border-y border-[#D5D0CB]/15 text-left">
                        <div>
                          <dt className="font-brand text-[10px] uppercase tracking-[0.12em] text-[#D5D0CB]/55">
                            Channel
                          </dt>
                          <dd className="mt-0.5 font-mono-tabular text-xs font-semibold text-[#D5D0CB]">
                            {isDiscovery ? 'Boards' : 'Direct'}
                          </dd>
                        </div>
                        <div className="border-l border-[#D5D0CB]/12 pl-2">
                          <dt className="font-brand text-[10px] uppercase tracking-[0.12em] text-[#D5D0CB]/55">
                            Reach
                          </dt>
                          <dd className="mt-0.5 font-mono-tabular text-xs font-semibold text-[#D5D0CB]">
                            Global
                          </dd>
                        </div>
                        <div className="border-l border-[#D5D0CB]/12 pl-2">
                          <dt className="font-brand text-[10px] uppercase tracking-[0.12em] text-[#D5D0CB]/55">
                            Status
                          </dt>
                          <dd className="mt-0.5 font-mono-tabular text-xs font-semibold text-[#8D263B]">
                            Verified
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Footer Action Row */}
                    <div className="pt-1 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-brand text-[10px] uppercase tracking-[0.14em] text-[#D5D0CB]/55">
                          {mkt.regionalNotes ? 'Global Partner' : 'Destination'}
                        </p>
                        <p className="font-brand text-xs sm:text-sm font-bold text-[#D5D0CB] truncate">
                          {isDiscovery ? `Explore on ${mkt.name}` : `Visit ${mkt.name} Store`}
                        </p>
                      </div>

                      {isActive ? (
                        <a
                          href={mkt.baseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={
                            isDiscovery ? `Explore on ${mkt.name}` : `Visit ${mkt.name} Store`
                          }
                          className={`h-11 w-11 rounded-full inline-flex items-center justify-center shrink-0 transition-transform hover:scale-105 ${
                            isDiscovery ? 'btn-3d-secondary' : 'btn-3d-primary'
                          }`}
                        >
                          <ArrowUpRight className="w-5 h-5 text-[#D5D0CB]" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="h-11 w-11 rounded-full inline-flex items-center justify-center shrink-0 border border-[#D5D0CB]/20 bg-[#172D50]/50 text-[#D5D0CB]/75">
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* Interactive Marketplace Deck Switcher & Controls */}
        {totalCards > 1 && (
          <div className="mt-2 flex flex-col items-center gap-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={stepPrev}
                className="btn-3d-secondary px-5 py-2.5 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold"
              >
                <ChevronLeft className="w-4 h-4 text-[#D5D0CB]" />
                <span>Previous Channel</span>
              </button>
              {activeMarketplace && (
                <a
                  href={activeMarketplace.baseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d-primary px-6 py-2.5 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold"
                >
                  <span>
                    {activeMarketplace.marketplaceType === 'discovery'
                      ? `Explore ${activeMarketplace.name}`
                      : `Shop ${activeMarketplace.name}`}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#D5D0CB]" />
                </a>
              )}
              <button
                type="button"
                onClick={stepNext}
                className="btn-3d-secondary px-5 py-2.5 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold"
              >
                <span>Next Channel</span>
                <ChevronRight className="w-4 h-4 text-[#D5D0CB]" />
              </button>
            </div>

            <div className="w-full pt-5 border-t border-[#D5D0CB]/18 flex flex-wrap items-center justify-center gap-2.5">
              {marketplaces.map((mkt, idx) => {
                const isCurrent = idx === safeActiveIndex;
                return (
                  <button
                    key={mkt.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-4 py-2 rounded-full inline-flex items-center gap-2 font-brand text-xs font-semibold transition-all ${
                      isCurrent ? 'btn-3d-primary' : 'btn-3d-secondary'
                    }`}
                  >
                    {mkt.marketplaceType === 'discovery' ? (
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{mkt.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </ScrollReveal>

      <ScrollReveal>
        <div className="card-3d-obsidian rounded-sm p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-brand text-xs uppercase tracking-[0.18em] text-[#8D263B] font-semibold flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#8D263B]" aria-hidden="true" />
              <span>How Ordering Works</span>
            </p>
            <p className="text-sm text-[#D5D0CB]/80 leading-relaxed">
              Every design inside our gallery links directly to its corresponding active listing. Simply open any artwork detail page and select your preferred storefront button.
            </p>
          </div>
          <Link
            to="/explore"
            className="btn-3d-primary px-6 py-3 rounded-sm font-brand text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Browse All Designs &rarr;
          </Link>
        </div>
      </ScrollReveal>
    </div>
  );
};
