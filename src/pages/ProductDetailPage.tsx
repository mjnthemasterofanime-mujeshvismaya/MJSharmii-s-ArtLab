import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Compass, ExternalLink, Heart, Share2, ShieldAlert, X, ZoomIn } from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import { ArtworkVisual } from '../components/ArtworkVisual';
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  STUDIO_EASE,
} from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { formatCurrency } from '../lib/i18n';
import { parseProductGenres, resolveProductCategory } from '../lib/officialCategories';
import { usePageSeo } from '../lib/seo';
import { ProductMarketplaceLink } from '../types/artlab';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    products,
    isAdmin,
    language,
    t,
    isFavourite,
    toggleFavourite,
    recordProductView,
    recordOutboundClick,
    fetchProductMarketplaceLinks,
    showToast,
  } = useArtLab();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedImage, setSelectedImage] = useState<string>('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [links, setLinks] = useState<ProductMarketplaceLink[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(true);

  useEffect(() => {
    if (!product) return;
    setSelectedImage(product.mainImage);
    recordProductView(product);

    let active = true;
    setLoadingLinks(true);
    fetchProductMarketplaceLinks(product.id).then((res) => {
      if (active) {
        setLinks(res);
        setLoadingLinks(false);
      }
    });
    return () => {
      active = false;
    };
  }, [product, fetchProductMarketplaceLinks, recordProductView]);

  const resolvedCategory = useMemo(() => {
    if (!product) {
      return {
        categoryId: '',
        categoryName: '',
        isOfficial: true,
        needsReview: false,
        suggestedOfficialId: null,
      };
    }
    return resolveProductCategory(product);
  }, [product]);

  const genres = useMemo(
    () => (product ? parseProductGenres(product.artGenre, product.artGenres) : []),
    [product]
  );

  const jsonLd = useMemo(() => {
    if (!product) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      description: product.shortDescription,
      category: resolvedCategory.categoryName || product.categoryName,
      brand: {
        '@type': 'Brand',
        name: "MJSharmii's ArtLab",
      },
    };
  }, [product, resolvedCategory]);

  usePageSeo({
    title: product?.seoTitle || product?.title || 'Artwork Showcase',
    description:
      product?.seoDescription ||
      product?.shortDescription ||
      "Explore original artwork at MJSharmii's ArtLab.",
    ogImage: product?.mainImage,
    jsonLd,
  });

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl font-medium text-[#D5D0CB]">Design Not Found</h1>
        <p className="mt-3 text-sm text-[#D5D0CB]/75">
          This artwork may have been archived or moved to another studio wing.
        </p>
        <Link
          to="/explore"
          className="btn-3d-primary mt-6 inline-block px-6 py-3 rounded-sm font-brand text-xs font-semibold"
        >
          Explore All Designs
        </Link>
      </div>
    );
  }

  const gallery = product.galleryImages?.length ? product.galleryImages : [product.mainImage];
  const saved = isFavourite(product.id);
  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (resolveProductCategory(p).categoryId === resolvedCategory.categoryId ||
          p.collectionId === product.collectionId)
    )
    .slice(0, 3);

  const validLinks = links.filter(
    (link) =>
      link.isVisible &&
      link.availability !== 'unavailable' &&
      link.productUrl.startsWith('https://')
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: product.shortDescription,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Artwork link copied to clipboard.', 'success');
    } catch {
      showToast('Share link ready in browser address bar.', 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 font-brand text-xs font-semibold text-[#D5D0CB]/70 hover:text-[#8D263B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Explore All Designs</span>
        </Link>
      </div>

      {/* Main Split Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Sticky Artwork Frame (Strictly View-Only) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: STUDIO_EASE }}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-4"
        >
          <div className="frame-3d-museum rounded-sm p-3 sm:p-4">
            <div className="relative aspect-[4/3] border border-[#D5D0CB]/25 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)] bg-[#101114] overflow-hidden">
              <ArtworkVisual
                src={selectedImage || product.mainImage}
                alt={product.title}
                title={product.title}
                subtitle={resolvedCategory.categoryName}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Inspect artwork detail"
                className="btn-3d-primary absolute bottom-4 right-4 min-h-[38px] px-3.5 py-2 rounded-sm inline-flex items-center gap-1.5 font-brand text-xs font-semibold"
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#D5D0CB]" aria-hidden="true" />
                <span>Inspect Detail</span>
              </button>
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`aspect-[4/3] border overflow-hidden transition-all bg-[#101114] ${
                    selectedImage === imgUrl
                      ? 'border-[#8D263B] ring-1 ring-[#8D263B]'
                      : 'border-[#D5D0CB]/20 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ArtworkVisual
                    src={imgUrl}
                    alt={`${product.title} view ${idx + 1}`}
                    title={product.title}
                    subtitle={resolvedCategory.categoryName}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}

          <p className="text-xs text-[#D5D0CB]/60">{t('pdp.visualOnly')}</p>
        </motion.div>

        {/* Right: Artwork Information & Verified Marketplace Redirection */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, delay: 0.08, ease: STUDIO_EASE }}
          className="lg:col-span-5 space-y-8"
        >
          <div className="pb-6 border-b border-[#D5D0CB]/18">
            <p className="font-brand text-xs text-[#D5D0CB]/70 font-semibold mb-2">
              <Link
                to={`/categories/${resolvedCategory.categoryId}`}
                className="hover:text-[#8D263B] hover:underline transition-colors"
              >
                {resolvedCategory.categoryName}
              </Link>
              {product.subcategory && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{product.subcategory}</span>
                </>
              )}
              {product.collectionName && (
                <>
                  <span aria-hidden="true"> · </span>
                  <Link
                    to={`/collections/${product.collectionId}`}
                    className="hover:text-[#8D263B] hover:underline transition-colors"
                  >
                    {product.collectionName}
                  </Link>
                </>
              )}
            </p>

            <h1 className="font-brand text-3xl sm:text-4xl font-bold tracking-tight text-balance text-[#D5D0CB]">
              {product.title}
            </h1>

            <p className="mt-3 text-base text-[#D5D0CB]/80 leading-relaxed">
              {product.shortDescription}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleFavourite(product)}
                className={`min-h-[42px] px-4 py-2 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold ${
                  saved ? 'btn-3d-primary' : 'btn-3d-secondary'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-[#D5D0CB] text-[#D5D0CB]' : 'text-[#8D263B]'}`} />
                <span>{saved ? t('common.saved') : t('common.saveFavourite')}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="btn-3d-secondary min-h-[42px] px-4 py-2 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold"
              >
                <Share2 className="w-4 h-4 text-[#8D263B]" />
                <span>{t('common.share')}</span>
              </button>
            </div>
          </div>

          {/* Verified External Marketplace Destinations */}
          <div className="card-3d-porcelain rounded-sm p-6 space-y-4">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.2em] text-[#8D263B] font-semibold mb-1">
                Marketplace Destinations
              </p>
              <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
                {t('pdp.chooseDestination')}
              </h2>
            </div>

            {loadingLinks ? (
              <div className="space-y-2.5 animate-pulse">
                <div className="h-12 bg-[#172D50]/50 rounded-sm" />
                <div className="h-12 bg-[#172D50]/50 rounded-sm" />
              </div>
            ) : validLinks.length > 0 ? (
              <div className="space-y-3">
                {validLinks.map((link) => {
                  const destinationUrl = link.affiliateUrl || link.productUrl;
                  const buttonLabel =
                    link.marketplaceType === 'discovery'
                      ? `View on ${link.marketplaceName}`
                      : `Buy on ${link.marketplaceName}`;
                  return (
                    <a
                      key={link.id}
                      href={destinationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => recordOutboundClick(product, link)}
                      className={`w-full min-h-[48px] px-5 py-3 rounded-sm flex items-center justify-between gap-4 font-brand text-sm font-semibold ${
                        link.marketplaceType === 'discovery' ? 'btn-3d-secondary' : 'btn-3d-primary'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {link.marketplaceType === 'discovery' ? (
                          <Compass className="w-4 h-4 shrink-0 text-[#D5D0CB]" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="w-4 h-4 shrink-0 text-[#D5D0CB]" aria-hidden="true" />
                        )}
                        <span>{buttonLabel}</span>
                      </span>
                      <span className="text-xs font-mono-tabular opacity-85 whitespace-nowrap shrink-0">
                        {typeof link.displayPrice === 'number' && link.displayPrice > 0
                          ? formatCurrency(link.displayPrice, link.currency || 'USD', language)
                          : link.marketplaceType === 'discovery'
                          ? 'Discovery Pin'
                          : 'External Listing'}
                      </span>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-sm border border-[#D5D0CB]/20 bg-[#101114]/80 space-y-2">
                <p className="font-brand text-sm font-semibold flex items-center gap-2 text-[#D5D0CB]">
                  <ShieldAlert className="w-4 h-4 text-[#8D263B] shrink-0" aria-hidden="true" />
                  <span>External Storefront Link Pending</span>
                </p>
                <p className="text-xs text-[#D5D0CB]/65 leading-relaxed">
                  Only verified direct marketplace URLs configured by the studio owner are displayed here.
                </p>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-block pt-1 font-brand text-xs font-semibold text-[#D5D0CB] hover:text-[#8D263B] hover:underline"
                  >
                    Configure Marketplace URLs in Admin Studio &rarr;
                  </Link>
                )}
              </div>
            )}

            <p className="text-xs text-[#D5D0CB]/60 leading-relaxed">{t('pdp.showcaseNotice')}</p>
          </div>

          {/* Full Studio Metadata */}
          <div className="space-y-6">
            <div>
              <h3 className="font-brand text-base font-semibold mb-2 text-[#D5D0CB]">
                Editorial Description
              </h3>
              <p className="text-sm text-[#D5D0CB]/80 leading-relaxed">{product.fullDescription}</p>
            </div>

            <dl className="border-t border-[#D5D0CB]/18 divide-y divide-[#D5D0CB]/15 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#D5D0CB]/65">Types of Art</dt>
                <dd className="font-brand font-medium text-right text-[#D5D0CB]">
                  {genres.length > 0 ? genres.join(' · ') : product.artGenre}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#D5D0CB]/65">Art Style</dt>
                <dd className="font-brand font-medium text-right text-[#D5D0CB]">{product.artStyle}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#D5D0CB]/65">Colour Palette</dt>
                <dd className="font-brand font-medium text-right text-[#D5D0CB]">
                  {product.colorPalette.join(' · ')}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#D5D0CB]/65">Collection</dt>
                <dd className="font-brand font-medium text-right text-[#D5D0CB]">
                  <Link
                    to={`/collections/${product.collectionId}`}
                    className="underline decoration-[#8D263B] hover:text-[#8D263B] transition-colors"
                  >
                    {product.collectionName}
                  </Link>
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#D5D0CB]/65">Tags</dt>
                <dd className="text-right text-xs text-[#D5D0CB]/65">{product.tags.join(' · ')}</dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </div>

      {/* Related Works */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#D5D0CB]/18">
          <ScrollReveal className="flex items-end justify-between mb-8">
            <h2 className="font-editorial text-3xl font-medium text-[#D5D0CB]">{t('pdp.related')}</h2>
            <Link to="/explore" className="font-brand text-xs font-semibold text-[#D5D0CB] hover:text-[#8D263B] transition-colors">
              Explore More &rarr;
            </Link>
          </ScrollReveal>
          <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {relatedProducts.map((rel) => (
              <ScrollStaggerItem key={rel.id}>
                <ProductCard product={rel} />
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </section>
      )}

      {/* High-Resolution Detail Lightbox (Strictly View-Only) */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[#101114]/90 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setZoomOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ duration: 0.28, ease: STUDIO_EASE }}
              className="relative max-w-4xl w-full bg-[#101114] border border-[#D5D0CB]/25 p-5 shadow-2xl rounded-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D5D0CB]/18">
                <p className="font-brand text-base font-semibold text-[#D5D0CB]">
                  {product.title} — Detail Inspection
                </p>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  aria-label="Close detail view"
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center border border-[#D5D0CB]/25 text-[#D5D0CB] hover:border-[#8D263B] hover:text-[#8D263B] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="aspect-[4/3] overflow-hidden border border-[#D5D0CB]/20 bg-[#172D50]/25">
                <ArtworkVisual
                  src={selectedImage || product.mainImage}
                  alt={product.title}
                  title={product.title}
                  subtitle={resolvedCategory.categoryName}
                  className="w-full h-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
