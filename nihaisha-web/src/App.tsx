import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { HomeMonograph } from './components/HomeMonograph';
import type { StudyArchiveTab } from './components/StudyBackupModal';
import type { ReferenceTarget } from './components/ReferenceDrawer';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ClinicalCaseDockButton } from './components/ClinicalCaseDrawer';
import { MobileQuickBar } from './components/MobileQuickBar';
import {
  TabId,
  RouteState,
  RecentStudyItem,
  parseHashRoute,
  buildHashRoute,
  getRecentStudyItems,
  recordRecentStudyItem,
  subscribeRecentStudyItems,
} from './utils/navigation';
import {
  SavedBookmark,
  getBookmarks,
  subscribeBookmarks,
} from './utils/studyProgress';

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const delays = [350, 900];
    let lastError: unknown;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const mod = await factory();
        try {
          sessionStorage.removeItem('nihaisha_chunk_reloaded');
        } catch {}
        return mod;
      } catch (err) {
        lastError = err;
        if (attempt < delays.length) {
          await new Promise(resolve => setTimeout(resolve, delays[attempt]));
        }
      }
    }

    // If module still fails to fetch (e.g. dev server restarted while tab stayed open),
    // trigger a single guarded reload to refresh the module graph cleanly.
    if (typeof window !== 'undefined') {
      try {
        const alreadyReloaded = sessionStorage.getItem('nihaisha_chunk_reloaded');
        if (!alreadyReloaded) {
          sessionStorage.setItem('nihaisha_chunk_reloaded', '1');
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
      } catch {}
    }

    throw lastError;
  });
}

const BookReader = lazyWithRetry(() =>
  import('./components/BookReader').then(m => ({ default: m.BookReader }))
);
const FormulaMatcher = lazyWithRetry(() =>
  import('./components/FormulaMatcher').then(m => ({ default: m.FormulaMatcher }))
);
const FormulaDifferentialStudio = lazyWithRetry(() =>
  import('./components/FormulaDifferentialStudio').then(m => ({
    default: m.FormulaDifferentialStudio,
  }))
);
const HexagramMatrix = lazyWithRetry(() =>
  import('./components/HexagramMatrix').then(m => ({ default: m.HexagramMatrix }))
);
const FengShuiCompass = lazyWithRetry(() =>
  import('./components/FengShuiCompass').then(m => ({ default: m.FengShuiCompass }))
);
const AcupunctureAtlas = lazyWithRetry(() =>
  import('./components/AcupunctureAtlas').then(m => ({ default: m.AcupunctureAtlas }))
);
const ClinicalCases = lazyWithRetry(() =>
  import('./components/ClinicalCases').then(m => ({ default: m.ClinicalCases }))
);
const HanTangCatalog = lazyWithRetry(() =>
  import('./components/HanTangCatalog').then(m => ({ default: m.HanTangCatalog }))
);
const HealthAssessment = lazyWithRetry(() =>
  import('./components/HealthAssessment').then(m => ({ default: m.HealthAssessment }))
);
const TianjiCalculator = lazyWithRetry(() =>
  import('./components/TianjiCalculator').then(m => ({ default: m.TianjiCalculator }))
);
const DosageConverter = lazyWithRetry(() =>
  import('./components/DosageConverter').then(m => ({ default: m.DosageConverter }))
);
const MeridianClock = lazyWithRetry(() =>
  import('./components/MeridianClock').then(m => ({ default: m.MeridianClock }))
);
const SolarTermsHealth = lazyWithRetry(() =>
  import('./components/SolarTermsHealth').then(m => ({ default: m.SolarTermsHealth }))
);
const StudyFlashcards = lazyWithRetry(() =>
  import('./components/StudyFlashcards').then(m => ({ default: m.StudyFlashcards }))
);
const BencaoAtlas = lazyWithRetry(() =>
  import('./components/BencaoAtlas').then(m => ({ default: m.BencaoAtlas }))
);
const TransmissionAtlas = lazyWithRetry(() =>
  import('./components/TransmissionAtlas').then(m => ({ default: m.TransmissionAtlas }))
);
const DiagnosticsAtlas = lazyWithRetry(() =>
  import('./components/DiagnosticsAtlas').then(m => ({ default: m.DiagnosticsAtlas }))
);
const XiangfaAtlas = lazyWithRetry(() =>
  import('./components/XiangfaAtlas').then(m => ({ default: m.XiangfaAtlas }))
);
const GlobalSearchModal = lazyWithRetry(() =>
  import('./components/GlobalSearchModal').then(m => ({ default: m.GlobalSearchModal }))
);
const ReferenceDrawer = lazyWithRetry(() =>
  import('./components/ReferenceDrawer').then(m => ({ default: m.ReferenceDrawer }))
);
const StudyBackupModal = lazyWithRetry(() =>
  import('./components/StudyBackupModal').then(m => ({ default: m.StudyBackupModal }))
);
const HerbSafetyModal = lazyWithRetry(() =>
  import('./components/HerbSafetyModal').then(m => ({ default: m.HerbSafetyModal }))
);
const KeyboardShortcutsModal = lazyWithRetry(() =>
  import('./components/KeyboardShortcutsModal').then(m => ({ default: m.KeyboardShortcutsModal }))
);
const ClinicalCaseDrawer = lazyWithRetry(() =>
  import('./components/ClinicalCaseDrawer').then(m => ({ default: m.ClinicalCaseDrawer }))
);

interface RouteErrorBoundaryProps {
  onGoHome: () => void;
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
}

class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Route module render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto px-4 py-16">
          <div className="song-sheet p-7 text-center space-y-4">
            <div className="inline-block vermilion-stamp px-2 py-0.5 text-xs">
              卷帙重载提示
            </div>
            <h3 className="font-serif font-bold text-lg text-[var(--text-main)]">
              当前卷目模块载入暂歇
            </h3>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
              可能因版本刚刚更新或网络短暂波动导致动态脚本未能及时获取，请点击下方按钮重新展卷。
            </p>
            <div className="flex items-center justify-center flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold transition-colors"
              >
                刷新重载当前卷
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onGoHome();
                }}
                className="px-4 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
              >
                返回书房首页
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const RouteLoadingFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
    <div className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-[var(--card-bg)] border border-[var(--card-border)] text-sm font-serif text-[var(--text-muted)]">
      <span className="song-kicker-mark" aria-hidden="true" />
      <span>正在展卷载入...</span>
    </div>
  </div>
);

const AppContent: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { tab: 'home' }
  );
  const [recentItems, setRecentItems] = useState<RecentStudyItem[]>(() => getRecentStudyItems());
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() => getBookmarks());
  const [searchOpen, setSearchOpen] = useState(false);
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [caseDrawerOpen, setCaseDrawerOpen] = useState(false);
  const [archiveInitialTab, setArchiveInitialTab] = useState<StudyArchiveTab>('bookmarks');
  const [referenceTarget, setReferenceTarget] = useState<ReferenceTarget | null>(null);
  const gChordTimerRef = useRef<number | null>(null);
  const gChordArmedRef = useRef(false);

  const openArchiveDrawer = useCallback((tab: StudyArchiveTab = 'bookmarks') => {
    setArchiveInitialTab(tab);
    setBackupModalOpen(true);
  }, []);

  const navigate = useCallback(
    (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => {
      const nextHash = buildHashRoute(tab, itemId);
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setRoute({ tab, itemId });
      if (meta) {
        setRecentItems(recordRecentStudyItem(meta));
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  useEffect(() => {
    const unsubRecent = subscribeRecentStudyItems(setRecentItems);
    const unsubBookmarks = subscribeBookmarks(setBookmarks);
    return () => {
      unsubRecent();
      unsubBookmarks();
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const CHORD_ROUTES: Record<string, TabId> = {
      h: 'home',
      r: 'reader',
      b: 'bencao',
      m: 'matcher',
      l: 'differentials',
      t: 'transmission',
      p: 'diagnostics',
      x: 'xiangfa',
      c: 'cases',
      f: 'flashcards',
      d: 'converter',
      a: 'acupuncture',
    };

    const disarmChord = () => {
      gChordArmedRef.current = false;
      if (gChordTimerRef.current !== null) {
        window.clearTimeout(gChordTimerRef.current);
        gChordTimerRef.current = null;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        disarmChord();
        setSearchOpen(prev => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isEditable =
        Boolean(target) &&
        (target!.tagName === 'INPUT' ||
          target!.tagName === 'TEXTAREA' ||
          target!.tagName === 'SELECT' ||
          target!.isContentEditable);
      if (isEditable || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        if (searchOpen || safetyModalOpen || backupModalOpen) return;
        e.preventDefault();
        disarmChord();
        setShortcutsOpen(prev => !prev);
        return;
      }

      if (
        searchOpen ||
        safetyModalOpen ||
        backupModalOpen ||
        shortcutsOpen ||
        caseDrawerOpen ||
        referenceTarget
      ) {
        disarmChord();
        return;
      }

      const key = e.key.toLowerCase();
      if (gChordArmedRef.current) {
        disarmChord();
        const dest = CHORD_ROUTES[key];
        if (dest) {
          e.preventDefault();
          navigate(dest);
        }
        return;
      }

      if (key === 'g' && !e.shiftKey) {
        gChordArmedRef.current = true;
        gChordTimerRef.current = window.setTimeout(() => {
          gChordArmedRef.current = false;
          gChordTimerRef.current = null;
        }, 900);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      disarmChord();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [navigate, searchOpen, safetyModalOpen, backupModalOpen, shortcutsOpen, caseDrawerOpen, referenceTarget]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-200 pb-14 md:pb-0">
      {/* Top Minimalist 3-Space Navbar with Full-Width Hover Secondary Menu */}
      <Navbar
        activeTab={route.tab}
        onNavigate={(tab, itemId) => navigate(tab, itemId)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenArchive={() => openArchiveDrawer('bookmarks')}
        archiveCount={bookmarks.length}
        onOpenSafetyModal={() => setSafetyModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className={`flex-1 ${route.tab !== 'home' ? 'interior-workspace' : ''}`}>
        {route.tab === 'home' && (
          <HomeMonograph
            onNavigate={(tab, itemId, meta) => navigate(tab, itemId, meta)}
            onOpenReference={setReferenceTarget}
            onOpenCaseDrawer={() => setCaseDrawerOpen(true)}
            recentItems={recentItems}
            bookmarks={bookmarks}
            onOpenBackup={tab => openArchiveDrawer(tab ?? 'backup')}
          />
        )}

        <RouteErrorBoundary key={route.tab} onGoHome={() => navigate('home')}>
          <Suspense fallback={<RouteLoadingFallback />}>
            {route.tab === 'matcher' && (
              <FormulaMatcher
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'differentials' && (
              <FormulaDifferentialStudio
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'converter' && (
              <DosageConverter
                initialItemId={route.itemId}
                onOpenReference={setReferenceTarget}
                onOpenSafetyModal={() => setSafetyModalOpen(true)}
              />
            )}
            {route.tab === 'cases' && (
              <ClinicalCases
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'flashcards' && (
              <StudyFlashcards onOpenReference={setReferenceTarget} />
            )}
            {route.tab === 'meridian_clock' && (
              <MeridianClock
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'solar_terms' && (
              <SolarTermsHealth
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}

            {route.tab === 'reader' && (
              <BookReader
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'hantang' && (
              <HanTangCatalog
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'acupuncture' && (
              <AcupunctureAtlas
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'tianji_calc' && (
              <TianjiCalculator
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'hexagrams' && (
              <HexagramMatrix initialItemId={route.itemId} onNavigate={navigate} />
            )}
            {route.tab === 'health' && (
              <HealthAssessment
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'bencao' && (
              <BencaoAtlas
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'transmission' && (
              <TransmissionAtlas
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'diagnostics' && (
              <DiagnosticsAtlas
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'xiangfa' && (
              <XiangfaAtlas
                initialItemId={route.itemId}
                onNavigate={navigate}
                onOpenReference={setReferenceTarget}
              />
            )}
            {route.tab === 'fengshui' && (
              <FengShuiCompass
                initialItemId={route.itemId}
                onNavigate={navigate}
              />
            )}
          </Suspense>
        </RouteErrorBoundary>
      </main>

      {/* Global Slide-Over Reference Drawer & Modals (Lazy-loaded on demand to slim first-load bundle) */}
      <Suspense fallback={null}>
        {referenceTarget && (
          <ReferenceDrawer
            target={referenceTarget}
            onClose={() => setReferenceTarget(null)}
            onNavigate={(tab, itemId) => navigate(tab, itemId)}
            onSelectTarget={setReferenceTarget}
            onOpenSafetyModal={() => setSafetyModalOpen(true)}
          />
        )}

        {searchOpen && (
          <GlobalSearchModal
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onOpenReference={target => {
              setSearchOpen(false);
              setReferenceTarget(target);
            }}
            onNavigate={(tab, itemId, meta) => {
              navigate(tab, itemId, meta);
              setSearchOpen(false);
            }}
          />
        )}

        {safetyModalOpen && (
          <HerbSafetyModal
            isOpen={safetyModalOpen}
            onClose={() => setSafetyModalOpen(false)}
          />
        )}

        {backupModalOpen && (
          <StudyBackupModal
            isOpen={backupModalOpen}
            onClose={() => setBackupModalOpen(false)}
            initialTab={archiveInitialTab}
            bookmarks={bookmarks}
            recentItems={recentItems}
            onNavigate={navigate}
          />
        )}

        {shortcutsOpen && (
          <KeyboardShortcutsModal
            isOpen={shortcutsOpen}
            onClose={() => setShortcutsOpen(false)}
          />
        )}

        {caseDrawerOpen && (
          <ClinicalCaseDrawer
            isOpen={caseDrawerOpen}
            onClose={() => setCaseDrawerOpen(false)}
            onNavigate={(tab, itemId) => navigate(tab, itemId)}
            onOpenReference={setReferenceTarget}
            onOpenSafetyModal={() => setSafetyModalOpen(true)}
          />
        )}
      </Suspense>

      <ClinicalCaseDockButton onOpen={() => setCaseDrawerOpen(true)} />
      <MobileQuickBar
        activeTab={route.tab}
        onNavigate={(tab, itemId) => navigate(tab, itemId)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCaseDrawer={() => setCaseDrawerOpen(true)}
      />

      {/* Footer */}
      <Footer
        onOpenBackup={() => openArchiveDrawer('backup')}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      {/* Offline PWA Status Indicator */}
      <OfflineIndicator />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
};
