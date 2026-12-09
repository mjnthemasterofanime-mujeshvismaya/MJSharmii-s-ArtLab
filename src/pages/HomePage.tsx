import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight, Share2, Sparkles } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useArtLab } from '../context/ArtLabContext';
import { ArtworkVisual } from '../components/ArtworkVisual';
import {
  RuleDraw,
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  STUDIO_EASE,
} from '../components/MotionPrimitives';
import {
  FEATURED_HALL_ART_IMAGE,
  FEATURED_MUSE_ART_IMAGE,
  FEATURED_SAMURAI_ART_IMAGE,
  FEATURED_TYPOGRAPHY_ART_IMAGE,
  GALLERY_HERO_ART_IMAGE,
  STUDIO_GALLERY_ARTWORKS,
} from '../data/catalogShowcase';
import { db } from '../lib/firebase';
import { OFFICIAL_ARTWORK_GENRES } from '../lib/officialCategories';
import { usePageSeo } from '../lib/seo';

export const HomePage: React.FC = () => {
  const {
    products,
    collections,
    marketplaces,
    siteSettings,
    language,
    t,
    showToast,
  } = useArtLab();

  const heroRef = useRef<HTMLElement | null>(null);
  const exhibitionRef = useRef<HTMLElement | null>(null);
  const aboutRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroProgress, [0, 1], [0, -28]);
  const heroMainY = useTransform(heroProgress, [0, 1], [0, -44]);
  const heroLeftCardY = useTransform(heroProgress, [0, 1], [0, -82]);
  const heroRightCardY = useTransform(heroProgress, [0, 1], [0, -64]);
  const heroGlowScale = useTransform(heroProgress, [0, 1], [1, 1.18]);

  const { scrollYProgress: exhibitionProgress } = useScroll({
    target: exhibitionRef,
    offset: ['start end', 'end start'],
  });
  const exhibitionPrimaryY = useTransform(exhibitionProgress, [0, 1], [24, -24]);
  const exhibitionAccentY = useTransform(exhibitionProgress, [0, 1], [44, -44]);

  const { scrollYProgress: aboutProgress } = useScroll({
    target: aboutRef,
    offset: ['start end', 'end start'],
  });
  const aboutFrameY = useTransform(aboutProgress, [0, 1], [26, -26]);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  usePageSeo({
    title: "MJSharmii's ArtLab — Where Imagination Becomes Art",
    description:
      'An independent international creative boutique showcasing original illustrations, imaginative designs, and curated merchandise.',
    canonicalPath: '/',
  });

  const featuredSpotlightProduct = useMemo(
    () => products.find((p) => p.isFeatured) || products[0] || null,
    [products]
  );

  const galleryCollections = useMemo(() => collections.slice(0, 6), [collections]);
  const primaryFeaturedCollections = galleryCollections.slice(0, 2);
  const secondaryFeaturedCollections = galleryCollections.slice(2, 6);

  const secondaryGridClass =
    secondaryFeaturedCollections.length === 1
      ? 'grid-cols-1'
      : secondaryFeaturedCollections.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : secondaryFeaturedCollections.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4';

  const handleShareStudio = async () => {
    const shareUrl = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "MJSharmii's ArtLab",
          text: 'Discover Art Beyond Imagination — Where Imagination Becomes Art.',
          url: shareUrl,
        });
        return;
      } catch {
        // Clipboard fallback below
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("MJSharmii's ArtLab link copied to clipboard.", 'success');
    } catch {
      showToast('Studio link ready in your browser address bar.', 'info');
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubmittingNewsletter(true);
    try {
      const subscriberId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await setDoc(doc(db, 'newsletter_subscribers', subscriberId), {
        id: subscriberId,
        email: cleanEmail,
        language,
        subscribedAt: serverTimestamp(),
      });
      setNewsletterEmail('');
      showToast('Subscribed to the ArtLab Studio Dispatch.', 'success');
    } catch {
      showToast('Unable to subscribe right now. Please try again later.', 'error');
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  const heroBannerSrc = siteSettings.heroImage || GALLERY_HERO_ART_IMAGE;
  const featuredSpotlightSrc = featuredSpotlightProduct?.mainImage || FEATURED_MUSE_ART_IMAGE;

  return (
    <div className="bg-[#101114] text-[#D5D0CB]">
      {/* B. EDITORIAL GALLERY HERO SECTION WITH SWIPE-UP 3D LAYERED PARALLAX */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-[#172D50]/40 via-[#101114] to-[#101114] border-b border-[#D5D0CB]/18"
      >
        <motion.div
          aria-hidden="true"
          style={{ scale: heroGlowScale }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(141,38,59,0.18),transparent_58%)]"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              style={{ y: heroTextY }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: STUDIO_EASE }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="inline-flex items-center gap-3 font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D5D0CB]/75">
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, delay: 0.12, ease: STUDIO_EASE }}
                  className="origin-left h-0.5 w-8 bg-gradient-to-r from-[#8D263B] to-[#D5D0CB]"
                  aria-hidden="true"
                />
                <span>Contemporary Creative Boutique</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl xl:text-[56px] font-medium tracking-tight text-[#D5D0CB] leading-[1.06]">
                {siteSettings.heroHeadline || 'Discover Art Beyond Imagination.'}
              </h1>

              <p className="text-base text-[#D5D0CB]/80 leading-relaxed max-w-lg">
                {siteSettings.heroSupportingText ||
                  "Explore original artwork, creative designs, and distinctive merchandise crafted inside MJSharmii's ArtLab."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/collections"
                  className="btn-3d-primary min-h-[46px] px-7 py-3 rounded-sm inline-flex items-center gap-2 font-brand text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap shrink-0"
                >
                  <span>Explore Collections</span>
                  <ArrowRight className="w-4 h-4 text-[#D5D0CB]" aria-hidden="true" />
                </Link>
                <Link
                  to="/new-arrivals"
                  className="btn-3d-secondary min-h-[46px] px-6 py-3 rounded-sm inline-flex items-center gap-2 font-brand text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap shrink-0"
                >
                  <span>Discover New Arrivals</span>
                </Link>
                <button
                  type="button"
                  onClick={handleShareStudio}
                  aria-label="Share MJSharmii's ArtLab"
                  className="btn-3d-secondary min-h-[46px] px-3.5 py-3 rounded-sm font-brand text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#8D263B]" aria-hidden="true" />
                  <span>Share</span>
                </button>
              </div>

              <div className="pt-5 border-t border-[#D5D0CB]/18 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#D5D0CB]/65">
                <span>Founded by M.J. Mujesh Dharshan</span>
                <span aria-hidden="true">·</span>
                <span>Tamil Nadu, India</span>
                <span aria-hidden="true">·</span>
                <Link to="/about" className="font-brand font-semibold text-[#D5D0CB] hover:text-[#8D263B] transition-colors">
                  Artist Monograph &rarr;
                </Link>
              </div>
            </motion.div>

            {/* 3D Museum-Framed Layered Artwork Stack */}
            <div className="lg:col-span-7 relative py-4 sm:py-6">
              {/* Recessed Left-Rear Gallery Plate */}
              <motion.div
                aria-hidden="true"
                style={{ y: heroLeftCardY }}
                initial={{ opacity: 0, x: -24, rotate: -7 }}
                animate={{ opacity: 0.72, x: 0, rotate: -6 }}
                transition={{ duration: 0.75, delay: 0.16, ease: STUDIO_EASE }}
                className="hidden sm:block pointer-events-none absolute -left-3 -bottom-2 w-[42%] aspect-[4/3] card-3d-obsidian rounded-sm p-2 z-0"
              >
                <div className="w-full h-full overflow-hidden border border-[#D5D0CB]/20 bg-[#101114]">
                  <img
                    src={FEATURED_SAMURAI_ART_IMAGE}
                    alt=""
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-75"
                  />
                </div>
              </motion.div>

              {/* Recessed Right-Rear Gallery Plate */}
              <motion.div
                aria-hidden="true"
                style={{ y: heroRightCardY }}
                initial={{ opacity: 0, x: 24, rotate: 6 }}
                animate={{ opacity: 0.74, x: 0, rotate: 5 }}
                transition={{ duration: 0.75, delay: 0.22, ease: STUDIO_EASE }}
                className="hidden sm:block pointer-events-none absolute -right-2 -top-2 w-[36%] aspect-[4/3] card-3d-obsidian rounded-sm p-2 z-0"
              >
                <div className="w-full h-full overflow-hidden border border-[#D5D0CB]/20 bg-[#101114]">
                  <img
                    src={FEATURED_TYPOGRAPHY_ART_IMAGE}
                    alt=""
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80"
                  />
                </div>
              </motion.div>

              {/* Primary Centerpiece 3D Museum Frame */}
              <motion.div
                style={{ y: heroMainY }}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.08, ease: STUDIO_EASE }}
                whileHover={{ y: -4 }}
                className="relative z-10 frame-3d-museum rounded-sm p-3 sm:p-4 select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="aspect-[16/10] w-full overflow-hidden border border-[#D5D0CB]/25 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)] bg-[#101114]">
                  <img
                    src={heroBannerSrc}
                    alt="MJSharmii's ArtLab Original Studio Gallery Work"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_24%]"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* C. FEATURED COLLECTIONS EXHIBITION GRID */}
      <section className="bg-gradient-to-b from-[#172D50]/28 via-[#101114] to-[#172D50]/18 border-b border-[#D5D0CB]/18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#D5D0CB]/18 relative">
            <div>
              <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B] mb-1.5">
                Curated Exhibitions
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#D5D0CB]">
                Featured Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="btn-3d-secondary px-4 py-2 rounded-sm font-brand text-xs font-semibold whitespace-nowrap shrink-0"
            >
              View All Collections &rarr;
            </Link>
            <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-32 bg-gradient-to-r from-[#8D263B] to-transparent" />
          </ScrollReveal>

          <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {primaryFeaturedCollections.map((col, idx) => {
              const coverSrc = idx === 0 ? FEATURED_HALL_ART_IMAGE : FEATURED_MUSE_ART_IMAGE;
              return (
                <ScrollStaggerItem key={col.id}>
                  <Link
                    to={`/collections/${col.slug}`}
                    className="group card-3d-porcelain rounded-sm overflow-hidden flex flex-col h-full"
                  >
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#172D50] via-[#8D263B] to-[#172D50]" />
                    <div className="p-3 bg-gradient-to-b from-[#172D50]/35 to-[#101114]">
                      <div className="aspect-[16/10] w-full overflow-hidden border border-[#D5D0CB]/20 shadow-[inset_0_2px_8px_rgba(0,0,0,0.45)]">
                        <ArtworkVisual
                          src={coverSrc}
                          alt={col.title}
                          title={col.title}
                          subtitle="Curated Collection"
                          className="w-full h-full"
                          zoomable
                        />
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-xs font-mono-tabular text-[10px] uppercase tracking-[0.16em] medallion-3d medallion-crimson font-semibold mb-2">
                          Exhibition 0{idx + 1}
                        </span>
                        <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#D5D0CB] group-hover:text-[#8D263B] transition-colors">
                          {col.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#D5D0CB]/75 line-clamp-2 leading-relaxed">
                          {col.description}
                        </p>
                      </div>
                      <span className="font-brand text-xs font-semibold text-[#D5D0CB] inline-flex items-center gap-1.5 pt-3 border-t border-[#D5D0CB]/15">
                        <span>Enter Collection</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#8D263B] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>

          {secondaryFeaturedCollections.length > 0 && (
            <ScrollStaggerGroup className={`mt-7 grid ${secondaryGridClass} gap-5`}>
              {secondaryFeaturedCollections.map((col, idx) => {
                const isDark = idx % 2 === 1;
                return (
                  <ScrollStaggerItem key={col.id}>
                    <Link
                      to={`/collections/${col.slug}`}
                      className={`group rounded-sm overflow-hidden flex flex-col justify-between text-[#D5D0CB] h-full ${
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
                            Exhibition {String(idx + 3).padStart(2, '0')}
                          </span>
                          <h3 className="font-editorial text-xl sm:text-2xl font-medium transition-colors mt-3 text-[#D5D0CB] group-hover:text-[#8D263B]">
                            {col.title}
                          </h3>
                          <p className="mt-2 text-xs line-clamp-3 leading-relaxed text-[#D5D0CB]/70">
                            {col.description}
                          </p>
                        </div>
                        <span className="font-brand text-xs font-semibold inline-flex items-center gap-1.5 pt-3 border-t border-[#D5D0CB]/15 text-[#D5D0CB]">
                          <span>Enter Collection</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#8D263B] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGroup>
          )}
        </div>
      </section>

      {/* F. FEATURED ARTWORK EDITORIAL EXHIBITION (Obsidian Museum Wing with 3D Scroll Spotlighting) */}
      <section
        ref={exhibitionRef}
        className="relative overflow-hidden bg-gradient-to-b from-[#172D50]/38 via-[#101114] to-[#101114] text-[#D5D0CB] border-b border-[#D5D0CB]/20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(141,38,59,0.22),transparent_58%)]"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-center">
              <motion.div
                style={{ y: exhibitionPrimaryY }}
                className="col-span-8 card-3d-obsidian rounded-sm p-2.5 sm:p-3 select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="aspect-[16/10] w-full overflow-hidden border border-[#D5D0CB]/25 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]">
                  <img
                    src={featuredSpotlightSrc}
                    alt={featuredSpotlightProduct?.title || "MJSharmii's ArtLab Featured Study"}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
              <motion.div
                style={{ y: exhibitionAccentY }}
                className="col-span-4 card-3d-obsidian rounded-sm p-2 sm:p-2.5 select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="aspect-[3/4] w-full overflow-hidden border border-[#D5D0CB]/25 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]">
                  <img
                    src={FEATURED_TYPOGRAPHY_ART_IMAGE}
                    alt="The Art of Typography Study"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
            </div>

            <ScrollReveal className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-3 font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D5D0CB]/80">
                <RuleDraw className="h-0.5 w-8 bg-gradient-to-r from-[#8D263B] to-[#D5D0CB]" />
                <span>Featured Artwork Exhibition</span>
              </div>

              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#D5D0CB] leading-tight">
                {featuredSpotlightProduct?.title || 'Renaissance Form, Midnight Type & Narrative Ink'}
              </h2>

              <p className="text-sm sm:text-base text-[#D5D0CB]/80 leading-relaxed">
                {featuredSpotlightProduct?.shortDescription ||
                  'Every composition begins inside the studio as original visual art — crafted to command attention across museum wall prints, collector stickers, and tailored garments.'}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {featuredSpotlightProduct ? (
                  <Link
                    to={`/products/${featuredSpotlightProduct.slug}`}
                    className="btn-3d-primary min-h-[44px] px-6 py-2.5 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold"
                  >
                    <span>View Artwork Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    to="/explore"
                    className="btn-3d-primary min-h-[44px] px-6 py-2.5 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold"
                  >
                    <span>Explore Visual Archive</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  to="/collections"
                  className="btn-3d-secondary min-h-[44px] px-5 py-2.5 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold"
                >
                  <span>Browse Collections</span>
                </Link>
              </div>
            </ScrollReveal>
          </div>

          {/* Curated Studio Art Strip + 7 Official Types of Art */}
          <div className="mt-14 pt-10 border-t border-[#D5D0CB]/18">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <p className="font-brand text-xs uppercase tracking-[0.18em] text-[#8D263B] font-semibold">
                Explore Types of Art
              </p>
              <div className="flex flex-wrap gap-2">
                {OFFICIAL_ARTWORK_GENRES.map((genre) => (
                  <Link
                    key={genre}
                    to={`/explore?genre=${encodeURIComponent(genre)}`}
                    className="px-3.5 py-1.5 rounded-sm card-3d-obsidian text-xs font-brand font-medium text-[#D5D0CB] hover:border-[#8D263B] hover:text-[#D5D0CB]"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            </ScrollReveal>

            <ScrollStaggerGroup className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {STUDIO_GALLERY_ARTWORKS.map((art) => (
                <ScrollStaggerItem key={art.id}>
                  <Link
                    to={`/explore?genre=${encodeURIComponent(art.genre)}`}
                    className="group card-3d-obsidian rounded-sm p-2.5 block h-full"
                  >
                    <div className="aspect-[4/3] overflow-hidden border border-[#D5D0CB]/20 bg-[#101114]">
                      <ArtworkVisual
                        src={art.image}
                        alt={art.title}
                        title={art.title}
                        className="w-full h-full"
                        zoomable
                      />
                    </div>
                    <p className="mt-2.5 font-brand text-xs font-semibold text-[#D5D0CB] group-hover:text-[#8D263B] transition-colors truncate">
                      {art.title}
                    </p>
                    <p className="text-[11px] text-[#D5D0CB]/60 truncate">{art.genre}</p>
                  </Link>
                </ScrollStaggerItem>
              ))}
            </ScrollStaggerGroup>
          </div>
        </div>
      </section>

      {/* F. ABOUT THE STUDIO */}
      <section ref={aboutRef} className="bg-gradient-to-b from-[#172D50]/24 to-[#101114] border-b border-[#D5D0CB]/18 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div style={{ y: aboutFrameY }} className="lg:col-span-5">
              <ScrollReveal className="frame-3d-museum rounded-sm p-3">
                <div className="aspect-[16/10] overflow-hidden border border-[#D5D0CB]/25 shadow-[inset_0_2px_8px_rgba(0,0,0,0.45)] bg-[#101114]">
                  <img
                    src={FEATURED_SAMURAI_ART_IMAGE}
                    alt="Original Illustration from MJSharmii's ArtLab"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </ScrollReveal>
            </motion.div>
            <ScrollReveal className="lg:col-span-7 space-y-4">
              <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B]">
                About the Studio
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#D5D0CB]">
                Original Vision by M.J. Mujesh Dharshan
              </h2>
              <p className="font-quote text-xl sm:text-2xl text-[#D5D0CB]/90 leading-snug">
                &ldquo;Art is an invitation into another world — designed with patience, character, and craft.&rdquo;
              </p>
              <p className="text-sm sm:text-base text-[#D5D0CB]/75 leading-relaxed">
                {siteSettings.aboutStory}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="btn-3d-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-sm font-brand text-xs font-semibold"
                >
                  <span>Read Full Artist Story</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D5D0CB]" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* J. MARKETPLACE DESTINATIONS */}
      <section className="bg-gradient-to-b from-[#101114] to-[#172D50]/22 border-b border-[#D5D0CB]/18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#D5D0CB]/18 relative">
            <div className="max-w-2xl">
              <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D263B] mb-1.5">
                Authorized Destinations
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#D5D0CB]">
                {t('section.marketplaces')}
              </h2>
              <p className="mt-2 text-sm text-[#D5D0CB]/75 leading-relaxed">
                Browse original designs here and complete ordering directly through trusted partner marketplaces.
              </p>
            </div>
            <Link
              to="/marketplaces"
              className="btn-3d-secondary px-4 py-2 rounded-sm font-brand text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Open Marketplace Directory &rarr;
            </Link>
            <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-32 bg-gradient-to-r from-[#8D263B] to-transparent" />
          </ScrollReveal>

          <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {marketplaces.map((mkt) => {
              const isDiscovery = mkt.marketplaceType === 'discovery';
              return (
                <ScrollStaggerItem key={mkt.id}>
                  <a
                    href={mkt.baseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group card-3d-porcelain rounded-sm overflow-hidden flex flex-col justify-between h-full"
                  >
                    <div
                      className={`h-1.5 w-full bg-gradient-to-r ${
                        isDiscovery
                          ? 'from-[#8D263B] via-[#D5D0CB]/60 to-[#8D263B]'
                          : 'from-[#172D50] via-[#8D263B] to-[#172D50]'
                      }`}
                    />
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-editorial text-2xl font-medium text-[#D5D0CB] group-hover:text-[#8D263B] transition-colors">
                            {mkt.name}
                          </h3>
                          <span
                            className={`h-8 w-8 rounded-sm inline-flex items-center justify-center medallion-3d ${
                              isDiscovery ? 'medallion-crimson' : 'medallion-sage'
                            }`}
                          >
                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm text-[#D5D0CB]/75 leading-relaxed">{mkt.description}</p>
                      </div>
                      <div className="pt-3 border-t border-[#D5D0CB]/15 flex items-center justify-between text-xs font-brand">
                        <span className="font-semibold text-[#D5D0CB]/65">
                          {isDiscovery ? 'Visual Discovery' : 'Official Storefront'}
                        </span>
                        <span className="text-[#D5D0CB] group-hover:text-[#8D263B] font-semibold transition-colors">
                          Visit Destination &rarr;
                        </span>
                      </div>
                    </div>
                  </a>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>
        </div>
      </section>

      {/* K. NEWSLETTER SUBSCRIPTION */}
      <section className="bg-[#101114]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <ScrollReveal>
            <div className="card-3d-porcelain rounded-sm p-8 sm:p-12 text-center space-y-5">
              <div className="inline-flex items-center gap-2 font-brand text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D5D0CB]/75">
                <Sparkles className="w-4 h-4 text-[#8D263B]" aria-hidden="true" />
                <span>{t('section.newsletter')}</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#D5D0CB]">
                Studio Releases &amp; Seasonal Editions
              </h2>
              <p className="text-sm sm:text-base text-[#D5D0CB]/75 max-w-xl mx-auto leading-relaxed">
                Receive quiet gallery dispatches whenever new illustrations and partner marketplace editions launch.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="mt-4 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for studio newsletter"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/25 text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)] focus:outline-none focus:border-[#8D263B]"
                />
                <button
                  type="submit"
                  disabled={submittingNewsletter}
                  className="btn-3d-primary min-h-[44px] px-7 py-2.5 rounded-sm font-brand text-xs sm:text-sm font-semibold disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {submittingNewsletter ? 'Joining...' : 'Subscribe'}
                </button>
              </form>
              <p className="text-xs text-[#D5D0CB]/60">
                Zero spam. Review our{' '}
                <Link to="/privacy" className="underline text-[#D5D0CB] hover:text-[#8D263B]">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
