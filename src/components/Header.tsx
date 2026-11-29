import { Layers, Sun, Moon, BookOpen, Download, Check, Terminal, Link2, Wrench, HelpCircle, Globe } from 'lucide-react';
import { LANG_LIST, type Lang, type Translations } from '../i18n/translations';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  t: Translations;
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
  t,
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
  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:flex-nowrap sm:px-6 sm:py-0">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-card text-accent">
            <Layers className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold tracking-tight text-primary">RAG Fit</span>
            <span className="hidden rounded border border-hairline bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
              v1.0
            </span>
            {activePreset && (
              <span className="animate-fade-in hidden border-l border-hairline pl-2.5 text-xs text-accent md:inline">
                {activePreset}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onOpenPresets}
            className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary"
          >
            <BookOpen className="h-3.5 w-3.5 text-accent" />
            <span className="hidden sm:inline">{t.scenariosBtn}</span>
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
            className="hidden items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary md:flex"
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
            <span className="hidden sm:inline">{t.helpBtn}</span>
          </button>

          <button
            onClick={onShareLink}
            className="hidden items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:border-hover hover:text-primary lg:flex"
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
            <span className="hidden sm:inline">{t.exportBtn}</span>
          </button>

          {/* Language Dropdown */}
          <div className="flex items-center gap-1 rounded-lg border border-hairline bg-card px-2 py-1">
            <Globe className="h-3.5 w-3.5 text-muted" />
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value as Lang)}
              aria-label="Select language"
              className="bg-transparent font-mono text-[11px] font-medium text-primary focus:outline-none"
            >
              {LANG_LIST.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-card text-primary">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-card text-secondary transition hover:border-hover hover:text-primary"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
