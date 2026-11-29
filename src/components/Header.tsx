import { useState } from 'react';
import {
  Sun,
  Moon,
  BookOpen,
  Download,
  Check,
  Terminal,
  Link2,
  Wrench,
  HelpCircle,
  Globe,
  Menu,
  X,
} from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '../engine/currency';
import { LANG_LIST, type Lang, type Translations } from '../i18n/translations';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  t: Translations;
  onGoHome: () => void;
  onOpenPresets: () => void;
  onOpenStarterKit: () => void;
  onOpenTroubleshooter: () => void;
  onOpenHelp: () => void;
  onShareLink: () => void;
  linkCopied: boolean;
  onExport: () => void;
  onCopy: () => void;
  copied: boolean;
  activePreset: string | null;
}

export function Header({
  theme,
  onToggleTheme,
  lang,
  onLangChange,
  currency,
  onCurrencyChange,
  t,
  onGoHome,
  onOpenPresets,
  onOpenStarterKit,
  onOpenTroubleshooter,
  onOpenHelp,
  onShareLink,
  linkCopied,
  onExport,
  onCopy,
  copied,
  activePreset,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const runMobileAction = (fn: () => void) => {
    fn();
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Logo + Click-to-Home */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onGoHome();
            }}
            className="group flex shrink-0 items-center gap-2 rounded-lg text-left transition focus:outline-none"
            title="Go to Home"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-hairline bg-card shadow-xs transition-transform duration-200 group-hover:scale-105 group-hover:border-accent sm:h-9 sm:w-9">
              <svg viewBox="0 0 64 64" fill="none" className="h-5 w-5 sm:h-6 sm:w-6">
                <path d="M18 22L32 14L46 22L32 30L18 22Z" className="fill-current text-accent" />
                <path d="M18 32L32 40L46 32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-primary" />
                <path d="M18 42L32 50L46 42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-accent" />
              </svg>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-primary transition group-hover:text-accent sm:text-base">
                RAG Fit
              </span>
              <span className="hidden rounded border border-hairline bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
                v1.0
              </span>
            </div>
          </button>

          {activePreset && (
            <span className="animate-fade-in hidden truncate border-l border-hairline pl-2.5 text-xs text-accent xl:inline">
              {activePreset}
            </span>
          )}
        </div>

        {/* Right: Desktop Nav + Compact Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Desktop Action Buttons (shown cleanly on lg+ screens with both Icon + Text) */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <button
              onClick={onOpenPresets}
              className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent" />
              <span>{t.scenariosBtn}</span>
            </button>

            <button
              onClick={onOpenStarterKit}
              className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary"
            >
              <Terminal className="h-3.5 w-3.5 text-accent" />
              <span>{t.starterKitBtn}</span>
            </button>

            <button
              onClick={onOpenTroubleshooter}
              className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary"
            >
              <Wrench className="h-3.5 w-3.5 text-accent" />
              <span>{t.debugBtn}</span>
            </button>

            <button
              onClick={onOpenHelp}
              className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary"
              title="Glossary, Notes & Production Warnings"
            >
              <HelpCircle className="h-3.5 w-3.5 text-accent" />
              <span>{t.helpBtn}</span>
            </button>

            <button
              onClick={onShareLink}
              className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary"
            >
              {linkCopied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Link2 className="h-3.5 w-3.5" />}
              <span>{linkCopied ? t.linkCopied : t.shareBtn}</span>
            </button>

            <button
              onClick={onCopy}
              className="hidden items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary xl:flex"
            >
              {copied && <Check className="h-3.5 w-3.5 text-accent" />}
              <span>{copied ? t.copied : t.copyMd}</span>
            </button>

            <button
              onClick={onExport}
              className="flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.exportBtn}</span>
            </button>
          </div>

          {/* Currency Selector (Always fits cleanly) */}
          <div className="flex items-center rounded-lg border border-hairline bg-card px-1.5 py-1 sm:px-2">
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              aria-label="Select currency"
              className="bg-transparent font-mono text-[11px] font-medium text-primary focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-card text-primary">
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>
          </div>

          {/* Language Selector (Always fits cleanly) */}
          <div className="flex items-center gap-1 rounded-lg border border-hairline bg-card px-1.5 py-1 sm:px-2">
            <Globe className="hidden h-3.5 w-3.5 text-muted sm:inline" />
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value as Lang)}
              aria-label="Select language"
              className="max-w-[76px] truncate bg-transparent font-mono text-[11px] font-medium text-primary focus:outline-none sm:max-w-none"
            >
              {LANG_LIST.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-card text-primary">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-card text-secondary transition hover:border-hover hover:text-primary"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Mobile / Tablet Hamburger Menu (< lg) */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-card text-secondary transition hover:border-hover hover:text-primary lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Drawer (< lg) — Consistent Icon + Text for every button */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-hairline bg-card px-4 py-3 lg:hidden">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-3">
            <button
              onClick={() => runMobileAction(onOpenPresets)}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-primary transition hover:border-accent"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">{t.scenariosBtn}</span>
            </button>

            <button
              onClick={() => runMobileAction(onOpenStarterKit)}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-primary transition hover:border-accent"
            >
              <Terminal className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">{t.starterKitBtn}</span>
            </button>

            <button
              onClick={() => runMobileAction(onOpenTroubleshooter)}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-primary transition hover:border-accent"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">{t.debugBtn}</span>
            </button>

            <button
              onClick={() => runMobileAction(onOpenHelp)}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-primary transition hover:border-accent"
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">{t.helpBtn}</span>
            </button>

            <button
              onClick={() => runMobileAction(onShareLink)}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-primary transition hover:border-accent"
            >
              {linkCopied ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
              ) : (
                <Link2 className="h-3.5 w-3.5 shrink-0 text-accent" />
              )}
              <span className="truncate">{linkCopied ? t.linkCopied : t.shareBtn}</span>
            </button>

            <button
              onClick={() => runMobileAction(onCopy)}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-primary transition hover:border-accent"
            >
              <Check className={`h-3.5 w-3.5 shrink-0 ${copied ? 'text-accent' : 'text-muted'}`} />
              <span className="truncate">{copied ? t.copied : t.copyMd}</span>
            </button>

            <button
              onClick={() => runMobileAction(onExport)}
              className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white transition hover:opacity-90 sm:col-span-3"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>{t.exportBtn}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
