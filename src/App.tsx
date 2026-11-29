import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { BentoSummary } from './components/BentoSummary';
import { ArchitectureAccordion } from './components/ArchitectureAccordion';
import { AnimatedArchitecture } from './components/AnimatedArchitecture';
import { PresetsModal } from './components/PresetsModal';
import { StarterKitModal } from './components/StarterKitModal';
import { TroubleshooterModal } from './components/TroubleshooterModal';
import { HelpModal } from './components/HelpModal';
import { AboutSection } from './components/AboutSection';
import { blueprintToMarkdown, generateBlueprint } from './engine/recommender';
import { CURRENCIES, type CurrencyCode } from './engine/currency';
import { loadRequirementsFromUrl, syncRequirementsToUrl } from './engine/urlState';
import { LANG_LIST, TRANSLATIONS, type Lang } from './i18n/translations';
import type { RealLifeScenario, UserRequirements } from './types/rag';

export default function App() {
  const [requirements, setRequirements] = useState<UserRequirements>(() =>
    loadRequirementsFromUrl(),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [activeLayerId, setActiveLayerId] = useState<string>('retrieval');
  const [pulseKey, setPulseKey] = useState(0);
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const [isStarterKitOpen, setIsStarterKitOpen] = useState(false);
  const [isTroubleshooterOpen, setIsTroubleshooterOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('rag-fit-bento-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('rag-fit-bento-lang') as Lang | null;
    return saved && LANG_LIST.some((l) => l.id === saved) ? saved : 'hinglish';
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('rag-fit-bento-currency') as CurrencyCode | null;
    return saved && CURRENCIES.some((c) => c.code === saved) ? saved : 'USD';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('rag-fit-bento-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('rag-fit-bento-lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('rag-fit-bento-currency', currency);
  }, [currency]);

  useEffect(() => {
    syncRequirementsToUrl(requirements);
  }, [requirements]);

  const t = TRANSLATIONS[lang];
  const blueprint = useMemo(() => generateBlueprint(requirements), [requirements]);

  const handleRequirementsChange = (next: UserRequirements) => {
    setRequirements(next);
    setActivePreset(null);
    setPulseKey((k) => k + 1);
  };

  const handleSelectScenario = (scenario: RealLifeScenario) => {
    setRequirements(scenario.requirements);
    setActivePreset(scenario.title);
    setPulseKey((k) => k + 1);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(blueprintToMarkdown(requirements, blueprint));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareLink = async () => {
    const url = syncRequirementsToUrl(requirements);
    await navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleExport = () => {
    const md = blueprintToMarkdown(requirements, blueprint);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${requirements.domain}-rag-fit-blueprint.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGoHome = () => {
    setIsPresetsOpen(false);
    setIsStarterKitOpen(false);
    setIsTroubleshooterOpen(false);
    setIsHelpOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-canvas text-primary">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        onLangChange={setLang}
        currency={currency}
        onCurrencyChange={setCurrency}
        t={t}
        onGoHome={handleGoHome}
        onOpenPresets={() => setIsPresetsOpen(true)}
        onOpenStarterKit={() => setIsStarterKitOpen(true)}
        onOpenTroubleshooter={() => setIsTroubleshooterOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onShareLink={handleShareLink}
        linkCopied={linkCopied}
        onExport={handleExport}
        onCopy={handleCopy}
        copied={copied}
        activePreset={activePreset}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <BentoSummary
          requirements={requirements}
          blueprint={blueprint}
          t={t}
          currency={currency}
          pulseKey={pulseKey}
          onChange={handleRequirementsChange}
        />

        <ArchitectureAccordion
          blueprint={blueprint}
          t={t}
          currency={currency}
          activeLayerId={activeLayerId}
          onSelectLayer={setActiveLayerId}
        />

        <AnimatedArchitecture
          blueprint={blueprint}
          t={t}
          onInspectLayer={(id) => setActiveLayerId(id)}
        />

        <AboutSection blueprint={blueprint} requirements={requirements} currency={currency} />
      </main>

      <PresetsModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelect={handleSelectScenario}
      />

      <StarterKitModal
        isOpen={isStarterKitOpen}
        onClose={() => setIsStarterKitOpen(false)}
        requirements={requirements}
      />

      <TroubleshooterModal
        isOpen={isTroubleshooterOpen}
        onClose={() => setIsTroubleshooterOpen(false)}
        onJumpToLayer={(layerId) => setActiveLayerId(layerId)}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
