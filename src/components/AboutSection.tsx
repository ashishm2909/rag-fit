import { Layers } from 'lucide-react';
import { convertUsdText, type CurrencyCode } from '../engine/currency';
import type { ProductionBlueprint, UserRequirements } from '../types/rag';

interface AboutSectionProps {
  blueprint: ProductionBlueprint;
  requirements: UserRequirements;
  currency: CurrencyCode;
}

export function AboutSection({ blueprint, requirements, currency }: AboutSectionProps) {
  return (
    <footer className="rounded-xl border border-hairline bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-accent" />
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              About RAG Fit
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-secondary">
            RAG Fit is a live, zero-backend architecture advisor for building real-world,
            production-grade RAG systems. Currently configured for{' '}
            <strong className="text-primary">{blueprint.architectureTitle}</strong> ({blueprint.complexityLevel})
            with {requirements.dataSources.length} data source(s), {requirements.deployment.replace('_', ' ')} hosting,
            and {blueprint.checklist.length} launch checks.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-[10px] text-muted">
            {blueprint.layers.length}-Layer Live Stack
          </span>
          <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-[10px] text-muted">
            {convertUsdText(blueprint.estimatedMonthlyCost, currency)}
          </span>
          <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-[10px] text-accent">
            100% Live Engine
          </span>
        </div>
      </div>
    </footer>
  );
}
