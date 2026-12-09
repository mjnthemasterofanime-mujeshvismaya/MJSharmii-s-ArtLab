import React from 'react';
import { Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  if (isInstalled || !canInstall) return null;

  return (
    <button
      type="button"
      onClick={promptInstall}
      aria-label="Install MJSharmii's ArtLab App"
      className={`min-h-[38px] px-3 py-1.5 rounded-sm inline-flex items-center gap-1.5 text-xs font-brand font-medium border border-[#D5D0CB]/20 bg-[#172D50]/35 text-[#D5D0CB] hover:border-[#8D263B] hover:bg-[#172D50]/65 transition-colors whitespace-nowrap shrink-0 ${className}`}
    >
      <Smartphone className="w-3.5 h-3.5 text-[#8D263B] shrink-0" aria-hidden="true" />
      <span>{compact ? 'Install' : 'Install App'}</span>
    </button>
  );
};
