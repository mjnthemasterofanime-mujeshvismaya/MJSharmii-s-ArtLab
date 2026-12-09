import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import { parseProductGenres, resolveProductCategory } from '../lib/officialCategories';
import { Product } from '../types/artlab';
import { ArtworkVisual } from './ArtworkVisual';
import { STUDIO_EASE } from './MotionPrimitives';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isFavourite, toggleFavourite, productLinksMap, recordOutboundClick } = useArtLab();
  const saved = isFavourite(product.id);
  const resolvedCategory = resolveProductCategory(product);
  const genres = parseProductGenres(product.artGenre, product.artGenres);

  const verifiedLinks = productLinksMap[product.id] || [];
  const primaryStorefrontLink =
    verifiedLinks.find((l) => l.marketplaceType === 'storefront') || verifiedLinks[0];

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: STUDIO_EASE }}
      className="group flex flex-col card-3d-porcelain rounded-sm overflow-hidden h-full"
    >
      {/* Top 3D Accent Hairline */}
      <div className="h-1 w-full bg-gradient-to-r from-[#172D50] via-[#8D263B] to-[#172D50]" />

      <Link
        to={`/products/${product.slug}`}
        className="block relative aspect-[4/3] overflow-hidden p-2.5 bg-gradient-to-b from-[#172D50]/40 to-[#101114] focus-visible:outline-2 focus-visible:outline-[#D5D0CB]"
      >
        <div className="w-full h-full overflow-hidden border border-[#D5D0CB]/20 shadow-[inset_0_2px_8px_rgba(0,0,0,0.48)] bg-[#101114]">
          <ArtworkVisual
            src={product.mainImage}
            alt={product.title}
            title={product.title}
            subtitle={resolvedCategory.categoryName}
            className="w-full h-full"
            zoomable
          />
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-brand text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D5D0CB]/70 truncate">
              <span>{resolvedCategory.categoryName}</span>
              {genres.length > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#D5D0CB]/90">{genres[0]}</span>
                </>
              )}
            </p>
            {product.isFeatured && (
              <span className="px-2 py-0.5 text-[10px] font-brand font-semibold uppercase tracking-[0.12em] medallion-3d medallion-crimson rounded-xs shrink-0">
                Featured
              </span>
            )}
          </div>

          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="font-brand text-lg font-bold text-[#D5D0CB] group-hover:text-[#D5D0CB] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>

          <p className="text-xs text-[#D5D0CB]/70 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-3 border-t border-[#D5D0CB]/15 flex items-center justify-between gap-3">
          {primaryStorefrontLink ? (
            <a
              href={primaryStorefrontLink.affiliateUrl || primaryStorefrontLink.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordOutboundClick(product, primaryStorefrontLink)}
              className="btn-3d-primary min-h-[36px] px-3.5 py-1.5 rounded-sm inline-flex items-center gap-1.5 font-brand text-xs font-semibold truncate"
            >
              <span className="truncate">
                {primaryStorefrontLink.marketplaceType === 'discovery'
                  ? `View on ${primaryStorefrontLink.marketplaceName}`
                  : `Buy on ${primaryStorefrontLink.marketplaceName}`}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#D5D0CB] shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <Link
              to={`/products/${product.slug}`}
              className="btn-3d-secondary min-h-[36px] px-3.5 py-1.5 rounded-sm inline-flex items-center gap-1.5 font-brand text-xs font-semibold truncate"
            >
              <span className="truncate">Inspect Artwork</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#8D263B] shrink-0" aria-hidden="true" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => toggleFavourite(product)}
            aria-label={
              saved ? `Remove ${product.title} from favourites` : `Save ${product.title} to favourites`
            }
            className={`min-h-[36px] min-w-[36px] rounded-sm inline-flex items-center justify-center transition-all ${
              saved
                ? 'medallion-3d medallion-crimson'
                : 'btn-3d-secondary text-[#D5D0CB]/75 hover:text-[#D5D0CB]'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-[#D5D0CB] text-[#D5D0CB]' : ''}`} />
          </button>
        </div>
      </div>
    </motion.article>
  );
};
