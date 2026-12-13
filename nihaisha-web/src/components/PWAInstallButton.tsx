import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="安装至桌面，支持离线研读"
        className={`border border-[#A6281D]/60 bg-[#FBF6EB] hover:bg-[#A6281D] hover:text-[#FBF6EB] text-[#A6281D] font-serif font-bold inline-flex items-center gap-1.5 transition-colors ${
          compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>安装书房应用</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="px-2.5 py-1 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-[#6B5644] hover:text-[#A6281D] text-xs font-serif font-bold inline-flex items-center gap-1 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>添加到主屏幕</span>
        </button>

        {showIOSGuide && (
          <div
            onClick={e => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          >
            <div className="w-full max-w-sm song-sheet p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#D8C6A8] pb-3">
                <span className="vermilion-stamp text-xs">iOS 安装指引</span>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="关闭指引"
                  className="p-1 text-[#6B5644] hover:text-[#A6281D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-serif font-bold text-base text-[#2A2016]">
                将「倪海厦经方书房」添加到桌面
              </h3>
              <ol className="text-xs sm:text-sm font-serif text-[#4A3B2C] space-y-2 leading-relaxed list-decimal pl-5">
                <li>轻点 Safari 底部工具栏的「分享」按钮。</li>
                <li>向下滑动菜单，选择「添加到主屏幕」。</li>
                <li>点击右上角「添加」，即可全屏离线研读。</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 bg-[#A6281D] text-[#FBF6EB] text-xs font-serif font-bold hover:bg-[#8F2016] transition-colors"
              >
                知道了
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
