import { InfoTip } from './InfoTip';
import { convertUsdText, formatAmount, type CurrencyCode } from '../engine/currency';
import type { Translations } from '../i18n/translations';
import type {
  AccessControlModel,
  AccuracyNeed,
  BudgetTier,
  ComplianceType,
  DataSourceType,
  DataVolume,
  DeploymentModel,
  DomainType,
  LatencySla,
  ProductionBlueprint,
  TeamSize,
  UpdateFrequency,
  UserRequirements,
} from '../types/rag';

interface BentoSummaryProps {
  requirements: UserRequirements;
  blueprint: ProductionBlueprint;
  t: Translations;
  currency: CurrencyCode;
  pulseKey: number;
  onChange: (next: UserRequirements) => void;
}

const DATA_SOURCE_LABELS: { id: DataSourceType; label: string }[] = [
  { id: 'pdfs_tables', label: 'PDFs & Tables' },
  { id: 'scanned_ocr', label: 'OCR / Scans' },
  { id: 'wiki_drive', label: 'Wikis / Drive' },
  { id: 'sql_structured', label: 'SQL DB' },
  { id: 'code_repos', label: 'Code Repos' },
];

const COMPLIANCE_LABELS: { id: ComplianceType; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'pii', label: 'PII' },
  { id: 'soc2_gdpr', label: 'SOC2 / GDPR' },
  { id: 'hipaa_audit', label: 'HIPAA / Audit' },
];

export function BentoSummary({
  requirements: req,
  blueprint: bp,
  t,
  currency,
  pulseKey,
  onChange,
}: BentoSummaryProps) {
  const set = <K extends keyof UserRequirements>(key: K, val: UserRequirements[K]) =>
    onChange({ ...req, [key]: val });

  const toggleSource = (id: DataSourceType) => {
    const exists = req.dataSources.includes(id);
    const next = exists ? req.dataSources.filter((s) => s !== id) : [...req.dataSources, id];
    if (next.length > 0) set('dataSources', next);
  };

  const toggleCompliance = (id: ComplianceType) => {
    if (id === 'none') {
      set('compliance', ['none']);
      return;
    }
    const wo = req.compliance.filter((c) => c !== 'none');
    const exists = wo.includes(id);
    const next = exists ? wo.filter((c) => c !== id) : [...wo, id];
    set('compliance', next.length > 0 ? next : ['none']);
  };

  return (
    <section className="space-y-4">
      {/* Top 3-Card Bento Metric Row with subtle pulse on parameter/scenario change */}
      <div key={pulseKey} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="animate-card-pulse rounded-xl border border-hairline bg-card p-4">
          <div className="flex items-center font-mono text-[11px] uppercase tracking-wider text-muted">
            <span>{t.estCost}</span>
            <InfoTip text={t.estCostTip} />
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-primary">
            {convertUsdText(bp.estimatedMonthlyCost, currency)}
          </div>
          <div className="mt-1 text-xs text-muted">
            DB + LLM + hosting ({req.budget})
          </div>
        </div>

        <div className="animate-card-pulse rounded-xl border border-hairline bg-card p-4">
          <div className="flex items-center font-mono text-[11px] uppercase tracking-wider text-muted">
            <span>{t.p95Latency}</span>
            <InfoTip text={t.p95LatencyTip} />
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-primary">
            {bp.expectedP95Latency}
          </div>
          <div className="mt-1 text-xs text-muted">
            Search + Rerank + First Token
          </div>
        </div>

        <div className="animate-card-pulse rounded-xl border border-hairline bg-card p-4">
          <div className="flex items-center font-mono text-[11px] uppercase tracking-wider text-muted">
            <span>{t.archTier}</span>
            <InfoTip text={t.archTierTip} />
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="font-mono text-xl font-semibold tracking-tight text-accent">
              {bp.complexityLevel}
            </span>
          </div>
          <div className="mt-1 truncate text-xs text-muted">
            {bp.architectureTitle}
          </div>
        </div>
      </div>

      {/* Compact Horizontal Requirement Bar */}
      <div className="rounded-xl border border-hairline bg-card p-3.5 space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.domainLabel}</span>
              <InfoTip text="Aapka use-case (HR, Support, Legal, Code) — isse chunking aur accuracy rules decide hote hain." />
            </label>
            <select
              value={req.domain}
              onChange={(e) => set('domain', e.target.value as DomainType)}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="enterprise_kb">Company KB / HR</option>
              <option value="customer_support">Support Bot</option>
              <option value="legal_finance">Legal / FinTech</option>
              <option value="engineering_code">Codebase / Docs</option>
              <option value="healthcare">Healthcare</option>
              <option value="ecommerce">Product Catalog</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.volumeLabel}</span>
              <InfoTip text="Total documents kitne hain — isse Vector DB size aur sharding decide hoti hai." />
            </label>
            <select
              value={req.dataVolume}
              onChange={(e) => set('dataVolume', e.target.value as DataVolume)}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="small">&lt; 10K docs</option>
              <option value="medium">10K – 500K</option>
              <option value="large">500K – 10M+</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.syncLabel}</span>
              <InfoTip text="Data kitni jaldi update hota hai: Manual, Daily Cron, ya Real-time Webhooks (CDC)." />
            </label>
            <select
              value={req.updateFrequency}
              onChange={(e) => set('updateFrequency', e.target.value as UpdateFrequency)}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="static">Weekly / Batch</option>
              <option value="daily">Daily Sync</option>
              <option value="realtime">Real-Time CDC</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.hostingLabel}</span>
              <InfoTip text="Cloud SaaS = OpenAI/Qdrant Cloud OK. Private VPC = Company AWS/GCP. On-Prem = Air-gapped self-hosted." />
            </label>
            <select
              value={req.deployment}
              onChange={(e) => set('deployment', e.target.value as DeploymentModel)}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="managed_cloud">Cloud SaaS</option>
              <option value="vpc_private">Private VPC</option>
              <option value="on_prem">On-Premises</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.accessLabel}</span>
              <InfoTip text="RBAC = Har user sirf apne allowed docs dekh sakta hai. Public = Sabke liye open." />
            </label>
            <select
              value={req.accessControl}
              onChange={(e) => set('accessControl', e.target.value as AccessControlModel)}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="public">Public / Shared</option>
              <option value="rbac_acl">Strict RBAC</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.speedAccLabel}</span>
              <InfoTip text="Fast chat (<800ms) mein Redis Cache lagta hai; Zero-Mistake mein deep Rerank + Evals." />
            </label>
            <select
              value={`${req.latencySla}:${req.accuracyNeed}`}
              onChange={(e) => {
                const [lat, acc] = e.target.value.split(':') as [LatencySla, AccuracyNeed];
                onChange({ ...req, latencySla: lat, accuracyNeed: acc });
              }}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="ultra_low:high_citations">&lt;800ms + Citations</option>
              <option value="fast:high_citations">&lt;2s + Citations</option>
              <option value="relaxed:zero_tolerance">Deep + Zero-Mistake</option>
              <option value="fast:best_effort">&lt;2s + Casual</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{t.budgetTeamLabel}</span>
              <InfoTip text="Aapka monthly budget aur team size — taaki sirf maintainable tools suggest hon." />
            </label>
            <select
              value={`${req.budget}:${req.teamSize}`}
              onChange={(e) => {
                const [b, tm] = e.target.value.split(':') as [BudgetTier, TeamSize];
                onChange({ ...req, budget: b, teamSize: tm });
              }}
              className="w-full rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary focus:border-accent focus:outline-none"
            >
              <option value="bootstrap:solo">Free · Solo ({formatAmount(0, currency)}–{formatAmount(50, currency)})</option>
              <option value="growth:mid">Growth · Team ({formatAmount(150, currency)}–{formatAmount(450, currency)})</option>
              <option value="enterprise:platform">Enterprise · Platform ({formatAmount(1200, currency)}+)</option>
              <option value="bootstrap:mid">Free · Team (3–8)</option>
              <option value="growth:solo">Growth · Solo (1–2)</option>
            </select>
          </div>
        </div>

        {/* Data Source & Compliance Multi-Select Pills — each with its own (i) tooltip! */}
        <div className="flex flex-col gap-2.5 border-t border-hairline pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted">
              {t.dataLabel}:
            </span>
            {DATA_SOURCE_LABELS.map((src) => {
              const active = req.dataSources.includes(src.id);
              return (
                <div
                  key={src.id}
                  className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-hairline bg-subtle text-secondary hover:border-hover hover:text-primary'
                  }`}
                >
                  <button type="button" onClick={() => toggleSource(src.id)}>
                    {src.label}
                  </button>
                  <InfoTip text={t.dataTips[src.id]} />
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted">
              {t.complianceLabel}:
            </span>
            {COMPLIANCE_LABELS.map((comp) => {
              const active = req.compliance.includes(comp.id);
              return (
                <div
                  key={comp.id}
                  className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-hairline bg-subtle text-secondary hover:border-hover hover:text-primary'
                  }`}
                >
                  <button type="button" onClick={() => toggleCompliance(comp.id)}>
                    {comp.label}
                  </button>
                  <InfoTip text={t.complianceTips[comp.id]} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
