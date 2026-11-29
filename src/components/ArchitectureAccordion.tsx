import { useState } from 'react';
import { ChevronDown, Check, AlertCircle } from 'lucide-react';
import { InfoTip } from './InfoTip';
import { convertUsdText, type CurrencyCode } from '../engine/currency';
import type { Translations } from '../i18n/translations';
import type { ProductionBlueprint } from '../types/rag';

const LAYER_TOOLTIPS: Record<string, string> = {
  ingestion: 'Documents (PDF, Drive, OCR) ko clean Markdown mein convert karna aur deleted files ko sync rakhna.',
  chunking: 'Bade documents ko chhote semantic pieces mein todna aur permission/source metadata lagana.',
  vectordb: 'Text ke vectors aur keywords (BM25) store karne wala database jisse millisecond mein search hoti hai.',
  retrieval: 'User ke sawaal ko refine karke top-30 results nikalna aur Reranker se best 5–6 chunks select karna.',
  generation: 'LLM ko strict context dekar citation-backed jawab banana aur prompt injection/PII block karna.',
  evaluation: 'Automated tests (RAGAS) jo deploy se pehle check karte hain ki bot hallucinate to nahi kar raha.',
  observability: 'Har request ka trace (retrieved chunks, latency, token cost) aur user feedback record karna.',
  infra: 'FastAPI backend, background workers, SSO auth aur hosting setup jo production load sambhale.',
};

interface ArchitectureAccordionProps {
  blueprint: ProductionBlueprint;
  t: Translations;
  currency: CurrencyCode;
  activeLayerId: string;
  onSelectLayer: (id: string) => void;
}

export function ArchitectureAccordion({
  blueprint: bp,
  t,
  currency,
  activeLayerId,
  onSelectLayer,
}: ArchitectureAccordionProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) =>
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left 7 Cols: 8-Step Collapsible Monospace Accordion */}
      <div className="space-y-2 lg:col-span-7">
        <div className="flex items-center justify-between px-1 pb-1">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
            {t.stackHeading}
          </h2>
          <span className="text-xs text-muted">{t.clickToExpand}</span>
        </div>

        {bp.layers.map((layer) => {
          const isOpen = activeLayerId === layer.id;
          return (
            <div
              key={layer.id}
              className={`rounded-xl border transition-colors ${
                isOpen
                  ? 'border-accent bg-card'
                  : 'border-hairline bg-card hover:border-hover'
              }`}
            >
              <button
                onClick={() => onSelectLayer(isOpen ? '' : layer.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {layer.stepNumber}
                  </span>
                  <span className="truncate text-sm font-medium text-primary">
                    {layer.title}
                  </span>
                  {LAYER_TOOLTIPS[layer.id] && <InfoTip text={LAYER_TOOLTIPS[layer.id]} />}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden rounded border border-hairline bg-subtle px-2 py-0.5 font-mono text-[11px] text-secondary sm:inline">
                    {layer.quickPick}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-accent' : ''
                    }`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="animate-fade-in space-y-3 border-t border-hairline px-4 py-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-sm font-semibold text-primary">
                      {layer.primaryPick.name}
                    </div>
                    <span className="rounded border border-accent bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent">
                      {layer.primaryPick.badge}
                    </span>
                  </div>

                  <p className="leading-relaxed text-secondary">
                    {layer.primaryPick.reason}
                  </p>

                  <div className="rounded-lg border border-hairline bg-subtle p-3 space-y-1.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                      Key Config
                    </div>
                    <ul className="space-y-1 text-secondary">
                      {layer.configHighlights.map((c, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-start sm:justify-between">
                    <div className="text-muted">
                      <span className="font-medium text-secondary">Alternative: </span>
                      {layer.alternative.name} — {layer.alternative.note}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-secondary">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>
                      <strong className="text-primary">Watch out: </strong>
                      {layer.productionGotcha}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Right 5 Cols: Latency/Cost Split + Fit Rationale & Checklist */}
      <div className="space-y-4 lg:col-span-5">
        <div className="px-1 pb-1">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
            {t.splitHeading}
          </h2>
        </div>

        {/* Latency & Cost Split Card */}
        <div className="rounded-xl border border-hairline bg-card p-4 space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-muted">
              <span className="flex items-center">
                {t.latencySplit}
                <InfoTip text="Har step mein kitne milliseconds lagte hain — isse bottleneck turant dikhta hai." />
              </span>
              <span className="text-primary">{bp.expectedP95Latency}</span>
            </div>
            <div className="space-y-2">
              {bp.latencySplit.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-secondary">{item.label}</span>
                    <span className="font-mono text-primary">{item.value}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-300"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-hairline pt-3">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-muted">
              <span className="flex items-center">
                {t.costSplit}
                <InfoTip text="Aapke monthly bill ka hissa kis component (LLM, Vector DB, Hosting) mein ja raha hai." />
              </span>
              <span className="text-primary">{convertUsdText(bp.estimatedMonthlyCost, currency)}</span>
            </div>
            <div className="space-y-1.5">
              {bp.costSplit.map((item) => (
                <div key={item.label} className="flex justify-between text-xs">
                  <span className="text-secondary">{item.label}</span>
                  <span className="font-mono text-primary">{convertUsdText(item.value, currency)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fit Rationale Card */}
        <div className="rounded-xl border border-hairline bg-card p-4 space-y-2.5">
          <div className="flex items-center font-mono text-[11px] uppercase tracking-wider text-muted">
            <span>{t.fitRationale}</span>
            <InfoTip text="Aapke inputs ke basis par sabse zaroori architectural rules jo fail hone se bachate hain." />
          </div>
          <ul className="space-y-2 text-xs text-secondary">
            {bp.keyDecisions.map((d, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span className="leading-relaxed">{d}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Compact Launch Checklist */}
        <div className="rounded-xl border border-hairline bg-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {t.checklistHeading}
            </span>
            <span className="font-mono text-[11px] text-accent">
              {bp.checklist.filter((c) => checked[c.id]).length}/{bp.checklist.length}
            </span>
          </div>
          <div className="space-y-1.5">
            {bp.checklist.map((item) => {
              const done = !!checked[item.id];
              return (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-subtle"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      done
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-canvas'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                  </span>
                  <span className={done ? 'text-muted line-through' : 'text-secondary'}>
                    {item.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
