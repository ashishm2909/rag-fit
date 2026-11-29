import { X, ArrowRight } from 'lucide-react';
import { REAL_LIFE_SCENARIOS } from '../data/scenarios';
import type { RealLifeScenario } from '../types/rag';

interface PresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (scenario: RealLifeScenario) => void;
}

export function PresetsModal({ isOpen, onClose, onSelect }: PresetsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="animate-fade-in flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-hairline bg-card">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-primary">Real-Life Firm Scenarios</h3>
            <p className="text-xs text-muted">
              Select a production case study to load its stack & live architecture flow.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-hairline p-1.5 text-muted hover:border-hover hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {REAL_LIFE_SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                onSelect(s);
                onClose();
              }}
              className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-4 text-left transition hover:border-accent"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {s.industry}
                  </span>
                  <span className="rounded border border-hairline bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-accent">
                    {s.badge}
                  </span>
                </div>
                <div className="text-sm font-semibold text-primary">{s.title}</div>
                <p className="text-xs leading-relaxed text-secondary">{s.summary}</p>
              </div>
              <div className="mt-3 flex items-center gap-1 font-mono text-[11px] font-medium text-accent">
                <span>Load Blueprint</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
