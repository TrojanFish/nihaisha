import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLang } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BookReader } from './components/BookReader';
import { FormulaMatcher } from './components/FormulaMatcher';
import { HexagramMatrix } from './components/HexagramMatrix';
import { FengShuiCompass } from './components/FengShuiCompass';
import { AcupunctureAtlas } from './components/AcupunctureAtlas';
import { ClinicalCases } from './components/ClinicalCases';
import { HanTangCatalog } from './components/HanTangCatalog';
import { HealthAssessment } from './components/HealthAssessment';
import { TianjiCalculator } from './components/TianjiCalculator';
import { DosageConverter } from './components/DosageConverter';
import { MeridianClock } from './components/MeridianClock';
import { SolarTermsHealth } from './components/SolarTermsHealth';
import { NihaixiaAIAssistant } from './components/NihaixiaAIAssistant';
import { StudyFlashcards } from './components/StudyFlashcards';
import { HerbSafetyModal } from './components/HerbSafetyModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { DeployGuideModal } from './components/DeployGuideModal';
import { Footer } from './components/Footer';

const AppContent: React.FC = () => {
  const { lang, applyDomTranslation } = useLang();
  const [activeTab, setActiveTab] = useState('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [deployGuideOpen, setDeployGuideOpen] = useState(false);
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);

  // When tab switches or on mount, apply DOM conversion if in Traditional mode
  useEffect(() => {
    if (lang === 'zh-TW') {
      const timer = setTimeout(() => {
        applyDomTranslation('zh-TW');
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeTab, lang]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-200">
      
      {/* Top Sticky Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab: string) => setActiveTab(tab)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenDeployGuide={() => setDeployGuideOpen(true)}
        onOpenSafetyModal={() => setSafetyModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HeroSection onNavigate={(tab: string) => setActiveTab(tab)} />
        )}

        {activeTab === 'ai_assistant' && <NihaixiaAIAssistant />}
        {activeTab === 'matcher' && <FormulaMatcher />}
        {activeTab === 'converter' && <DosageConverter />}
        {activeTab === 'cases' && <ClinicalCases />}
        {activeTab === 'flashcards' && <StudyFlashcards />}
        {activeTab === 'meridian_clock' && <MeridianClock />}
        {activeTab === 'solar_terms' && <SolarTermsHealth />}
        
        {activeTab === 'reader' && <BookReader />}
        {activeTab === 'hantang' && <HanTangCatalog />}
        {activeTab === 'acupuncture' && <AcupunctureAtlas />}
        {activeTab === 'tianji_calc' && <TianjiCalculator />}
        {activeTab === 'hexagrams' && <HexagramMatrix />}
        {activeTab === 'health' && <HealthAssessment />}
        {activeTab === 'fengshui' && <FengShuiCompass />}
      </main>

      {/* Global Modals */}
      <GlobalSearchModal 
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(tab: string) => {
          setActiveTab(tab);
          setSearchOpen(false);
        }}
      />

      <DeployGuideModal 
        isOpen={deployGuideOpen}
        onClose={() => setDeployGuideOpen(false)} 
      />

      <HerbSafetyModal
        isOpen={safetyModalOpen}
        onClose={() => setSafetyModalOpen(false)}
      />

      {/* Footer */}
      <Footer />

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
