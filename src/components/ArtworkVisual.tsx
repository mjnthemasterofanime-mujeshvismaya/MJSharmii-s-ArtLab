import React, { useState } from 'react';
import { LOGO_IMAGE } from '../data/catalogShowcase';

interface ArtworkVisualProps {
  src?: string;
  alt: string;
  title: string;
  subtitle?: string;
  className?: string;
  zoomable?: boolean;
  containMode?: boolean;
}

export const ArtworkVisual: React.FC<ArtworkVisualProps> = ({
  src,
  alt,
  title,
  subtitle,
  className = '',
  zoomable = false,
  containMode = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const isInvalidOrEmpty =
    !src ||
    imgError ||
    src.startsWith('svg:') ||
    src.startsWith('/src/assets/images/');

  if (isInvalidOrEmpty) {
    return (
      <div
        className={`artwork-frame relative overflow-hidden select-none bg-[#172D50]/35 border border-[#D5D0CB]/15 p-4 flex flex-col items-center justify-center text-center ${className}`}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="w-full h-full border border-[#D5D0CB]/25 bg-[#101114] px-4 py-5 flex flex-col items-center justify-center gap-2.5">
          <img
            src={LOGO_IMAGE}
            alt="MJSharmii's ArtLab"
            className="h-9 w-9 object-contain opacity-90"
            referrerPolicy="no-referrer"
          />
          <p className="font-editorial text-lg font-medium text-[#D5D0CB] leading-snug line-clamp-2">
            {title}
          </p>
          {subtitle && (
            <p className="font-brand text-[11px] uppercase tracking-[0.18em] text-[#D5D0CB]/65">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`artwork-frame relative overflow-hidden select-none bg-[#101114] ${className}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full transition-transform duration-700 ease-out ${
          containMode ? 'object-contain p-5 sm:p-8' : 'object-cover'
        } ${zoomable ? 'group-hover:scale-[1.03]' : ''}`}
      />
    </div>
  );
};
