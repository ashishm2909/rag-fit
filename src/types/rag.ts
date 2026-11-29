export type DomainType =
  | 'enterprise_kb'
  | 'customer_support'
  | 'legal_finance'
  | 'engineering_code'
  | 'healthcare'
  | 'ecommerce';

export type DataSourceType =
  | 'pdfs_tables'
  | 'scanned_ocr'
  | 'wiki_drive'
  | 'sql_structured'
  | 'code_repos';

export type DataVolume = 'small' | 'medium' | 'large';
export type UpdateFrequency = 'static' | 'daily' | 'realtime';
export type DeploymentModel = 'managed_cloud' | 'vpc_private' | 'on_prem';
export type AccessControlModel = 'public' | 'rbac_acl';
export type ComplianceType = 'none' | 'pii' | 'soc2_gdpr' | 'hipaa_audit';
export type LatencySla = 'relaxed' | 'fast' | 'ultra_low';
export type AccuracyNeed = 'best_effort' | 'high_citations' | 'zero_tolerance';
export type BudgetTier = 'bootstrap' | 'growth' | 'enterprise';
export type TeamSize = 'solo' | 'mid' | 'platform';

export interface UserRequirements {
  domain: DomainType;
  dataSources: DataSourceType[];
  dataVolume: DataVolume;
  updateFrequency: UpdateFrequency;
  deployment: DeploymentModel;
  accessControl: AccessControlModel;
  compliance: ComplianceType[];
  latencySla: LatencySla;
  accuracyNeed: AccuracyNeed;
  budget: BudgetTier;
  teamSize: TeamSize;
}

export interface RealLifeScenario {
  id: string;
  title: string;
  industry: string;
  badge: string;
  summary: string;
  realWorldChallenge: string;
  requirements: UserRequirements;
}

export interface BlueprintLayer {
  id: string;
  stepNumber: string;
  title: string;
  tagline: string;
  quickPick: string;
  quickRole: string;
  primaryPick: {
    name: string;
    badge: string;
    reason: string;
  };
  alternative: {
    name: string;
    note: string;
  };
  configHighlights: string[];
  productionGotcha: string;
}

export interface ChecklistItem {
  id: string;
  phase: 'Data & Security' | 'Retrieval & Quality' | 'Eval & Ops';
  text: string;
  critical: boolean;
}

export interface SplitBreakdownItem {
  label: string;
  value: string;
  percent: number;
}

export interface ProductionBlueprint {
  architectureTitle: string;
  architectureSummary: string;
  estimatedMonthlyCost: string;
  expectedP95Latency: string;
  complexityLevel: 'Lean Production' | 'Standard Production' | 'Enterprise Grade';
  keyDecisions: string[];
  latencySplit: SplitBreakdownItem[];
  costSplit: SplitBreakdownItem[];
  layers: BlueprintLayer[];
  checklist: ChecklistItem[];
}
