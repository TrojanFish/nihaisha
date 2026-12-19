import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-4 left-4 z-50 border border-[var(--accent)] bg-[var(--card-bg)] text-[var(--text-main)] px-3.5 py-2 text-xs font-serif shadow-lg flex items-center gap-2 print:hidden"
    >
      <WifiOff className="w-3.5 h-3.5 text-[var(--accent)]" />
      <span>当前处于离线模式 · 正在使用本地缓存典籍研读</span>
    </div>
  );
};
