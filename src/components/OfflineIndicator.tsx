import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#172D50] text-[#D5D0CB] border-b border-[#8D263B] px-4 py-2 text-center text-xs font-brand flex items-center justify-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#8D263B]" aria-hidden="true" />
      <span>Offline viewing mode — previously browsed artworks and saved favourites remain accessible.</span>
    </div>
  );
};
