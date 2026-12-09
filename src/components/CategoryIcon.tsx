import React from 'react';
import {
  Baby,
  Gem,
  Gift,
  House,
  Image as ImageIcon,
  NotebookPen,
  Shirt,
  Smartphone,
  Sticker,
} from 'lucide-react';
import { OfficialCategoryDefinition } from '../lib/officialCategories';

interface CategoryIconProps {
  iconKey: OfficialCategoryDefinition['iconKey'];
  className?: string;
}

export function getCategoryMedallionTone(categoryId: string): {
  medallionClass: string;
  accentBarClass: string;
  shadeBgClass: string;
} {
  switch (categoryId) {
    case 'clothing':
    case 'wall-art':
    case 'accessories':
      return {
        medallionClass: 'medallion-3d medallion-crimson',
        accentBarClass: 'from-[#8D263B] via-[#D5D0CB]/60 to-[#172D50]',
        shadeBgClass: 'bg-gradient-to-br from-[#172D50]/45 via-[#131926] to-[#101114]',
      };
    case 'stickers':
    case 'home-living':
    case 'stationery-office':
      return {
        medallionClass: 'medallion-3d medallion-sage',
        accentBarClass: 'from-[#172D50] via-[#8D263B] to-[#172D50]',
        shadeBgClass: 'bg-gradient-to-br from-[#172D50]/55 via-[#131A29] to-[#101114]',
      };
    case 'phone-cases':
    case 'kids-babies':
    case 'gifts':
    default:
      return {
        medallionClass: 'medallion-3d medallion-obsidian',
        accentBarClass: 'from-[#101114] via-[#D5D0CB]/45 to-[#8D263B]',
        shadeBgClass: 'bg-gradient-to-br from-[#172D50]/40 via-[#121620] to-[#101114]',
      };
  }
}

export interface CategoryAuraPalette {
  leftOrb: string;
  centerOrb: string;
  rightRim: string;
  stackBack1: string;
  stackBack2: string;
  emblemBg: string;
  emblemText: string;
}

export function getCategoryAuraPalette(categoryId: string): CategoryAuraPalette {
  switch (categoryId) {
    case 'clothing':
    case 'wall-art':
    case 'accessories':
      return {
        leftOrb: 'radial-gradient(circle, rgba(141, 38, 59, 0.72) 0%, transparent 68%)',
        centerOrb: 'radial-gradient(circle, rgba(23, 45, 80, 0.85) 0%, transparent 70%)',
        rightRim: 'radial-gradient(circle, rgba(213, 208, 203, 0.18) 0%, transparent 65%)',
        stackBack1: 'linear-gradient(90deg, #8D263B 0%, #101114 55%, #172D50 100%)',
        stackBack2: 'linear-gradient(90deg, #172D50 0%, #8D263B 55%, #101114 100%)',
        emblemBg: 'radial-gradient(circle at 30% 25%, #8D263B 0%, #4E1521 65%, #101114 100%)',
        emblemText: 'text-[#D5D0CB]',
      };
    case 'stickers':
    case 'home-living':
    case 'stationery-office':
      return {
        leftOrb: 'radial-gradient(circle, rgba(23, 45, 80, 0.88) 0%, transparent 68%)',
        centerOrb: 'radial-gradient(circle, rgba(141, 38, 59, 0.65) 0%, transparent 70%)',
        rightRim: 'radial-gradient(circle, rgba(213, 208, 203, 0.2) 0%, transparent 65%)',
        stackBack1: 'linear-gradient(90deg, #172D50 0%, #101114 55%, #8D263B 100%)',
        stackBack2: 'linear-gradient(90deg, #8D263B 0%, #172D50 55%, #101114 100%)',
        emblemBg: 'radial-gradient(circle at 30% 25%, #234375 0%, #172D50 65%, #101114 100%)',
        emblemText: 'text-[#D5D0CB]',
      };
    case 'phone-cases':
    case 'kids-babies':
    case 'gifts':
    default:
      return {
        leftOrb: 'radial-gradient(circle, rgba(141, 38, 59, 0.68) 0%, transparent 68%)',
        centerOrb: 'radial-gradient(circle, rgba(23, 45, 80, 0.84) 0%, transparent 70%)',
        rightRim: 'radial-gradient(circle, rgba(213, 208, 203, 0.22) 0%, transparent 65%)',
        stackBack1: 'linear-gradient(90deg, #172D50 0%, #8D263B 55%, #172D50 100%)',
        stackBack2: 'linear-gradient(90deg, #101114 0%, #172D50 55%, #8D263B 100%)',
        emblemBg: 'radial-gradient(circle at 30% 25%, #1E3963 0%, #141D2E 65%, #101114 100%)',
        emblemText: 'text-[#D5D0CB]',
      };
  }
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ iconKey, className = 'w-4 h-4' }) => {
  switch (iconKey) {
    case 'Shirt':
      return <Shirt className={className} aria-hidden="true" />;
    case 'Sticker':
      return <Sticker className={className} aria-hidden="true" />;
    case 'Smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'Image':
      return <ImageIcon className={className} aria-hidden="true" />;
    case 'House':
      return <House className={className} aria-hidden="true" />;
    case 'Baby':
      return <Baby className={className} aria-hidden="true" />;
    case 'Gem':
      return <Gem className={className} aria-hidden="true" />;
    case 'NotebookPen':
      return <NotebookPen className={className} aria-hidden="true" />;
    case 'Gift':
      return <Gift className={className} aria-hidden="true" />;
    default:
      return <Sticker className={className} aria-hidden="true" />;
  }
};
