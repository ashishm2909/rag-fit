import type { RealLifeScenario, UserRequirements } from '../types/rag';

export const DEFAULT_REQUIREMENTS: UserRequirements = {
  domain: 'enterprise_kb',
  dataSources: ['pdfs_tables', 'wiki_drive'],
  dataVolume: 'medium',
  updateFrequency: 'daily',
  deployment: 'managed_cloud',
  accessControl: 'rbac_acl',
  compliance: ['pii', 'soc2_gdpr'],
  latencySla: 'fast',
  accuracyNeed: 'high_citations',
  budget: 'growth',
  teamSize: 'mid',
};

export const REAL_LIFE_SCENARIOS: RealLifeScenario[] = [
  {
    id: 'enterprise-hr-rbac',
    title: 'Enterprise HR & Policy Copilot',
    industry: 'Mid-to-Large Enterprise',
    badge: 'RBAC + Multi-Source',
    summary:
      'Employees query Confluence, Google Drive, and HR PDFs for leave, payroll, and IT policies.',
    realWorldChallenge:
      'Salary bands and executive memos must never leak across departments—ACL pre-filtering is mandatory.',
    requirements: {
      domain: 'enterprise_kb',
      dataSources: ['pdfs_tables', 'wiki_drive'],
      dataVolume: 'medium',
      updateFrequency: 'daily',
      deployment: 'vpc_private',
      accessControl: 'rbac_acl',
      compliance: ['pii', 'soc2_gdpr'],
      latencySla: 'fast',
      accuracyNeed: 'high_citations',
      budget: 'growth',
      teamSize: 'mid',
    },
  },
  {
    id: 'fintech-compliance',
    title: 'FinTech Audit & KYC RAG',
    industry: 'Banking & FinTech',
    badge: 'Zero-Hallucination',
    summary:
      'Analysts query SEC filings, scanned KYC PDFs, financial tables, and SQL risk ledgers.',
    realWorldChallenge:
      'Tables break under naive chunking, scanned PDFs need OCR, and hallucinated numbers trigger audit failures.',
    requirements: {
      domain: 'legal_finance',
      dataSources: ['pdfs_tables', 'scanned_ocr', 'sql_structured'],
      dataVolume: 'large',
      updateFrequency: 'realtime',
      deployment: 'vpc_private',
      accessControl: 'rbac_acl',
      compliance: ['pii', 'soc2_gdpr', 'hipaa_audit'],
      latencySla: 'relaxed',
      accuracyNeed: 'zero_tolerance',
      budget: 'enterprise',
      teamSize: 'platform',
    },
  },
  {
    id: 'saas-support-bot',
    title: 'SaaS Support & Ticket Bot',
    industry: 'B2B SaaS',
    badge: 'Ultra-Low Latency',
    summary:
      'Live chat widget answering customer questions from help-center docs, API guides, and past tickets.',
    realWorldChallenge:
      'Users abandon chat if first token takes >1.5s. Exact error codes fail pure vector search—BM25 + semantic cache needed.',
    requirements: {
      domain: 'customer_support',
      dataSources: ['wiki_drive', 'pdfs_tables'],
      dataVolume: 'medium',
      updateFrequency: 'realtime',
      deployment: 'managed_cloud',
      accessControl: 'public',
      compliance: ['pii'],
      latencySla: 'ultra_low',
      accuracyNeed: 'high_citations',
      budget: 'growth',
      teamSize: 'mid',
    },
  },
  {
    id: 'healthcare-clinical',
    title: 'Healthcare Clinical Assistant',
    industry: 'Healthcare',
    badge: 'On-Prem / HIPAA',
    summary:
      'Doctors query clinical protocols, drug interactions, and scanned patient discharge summaries.',
    realWorldChallenge:
      'Strict HIPAA / air-gapped requirement means data cannot leave hospital servers. Self-hosted open models required.',
    requirements: {
      domain: 'healthcare',
      dataSources: ['pdfs_tables', 'scanned_ocr'],
      dataVolume: 'medium',
      updateFrequency: 'daily',
      deployment: 'on_prem',
      accessControl: 'rbac_acl',
      compliance: ['pii', 'hipaa_audit'],
      latencySla: 'fast',
      accuracyNeed: 'zero_tolerance',
      budget: 'enterprise',
      teamSize: 'platform',
    },
  },
  {
    id: 'engineering-code-rag',
    title: 'Engineering Codebase Search',
    industry: 'Software & DevTools',
    badge: 'AST + Hybrid',
    summary:
      'Developers ask architecture questions across 400+ microservices, GitHub PRs, and runbooks.',
    realWorldChallenge:
      'Standard text splitters break functions mid-logic. Needs AST-aware code chunking + exact symbol matching.',
    requirements: {
      domain: 'engineering_code',
      dataSources: ['code_repos', 'wiki_drive'],
      dataVolume: 'large',
      updateFrequency: 'realtime',
      deployment: 'vpc_private',
      accessControl: 'rbac_acl',
      compliance: ['soc2_gdpr'],
      latencySla: 'fast',
      accuracyNeed: 'high_citations',
      budget: 'growth',
      teamSize: 'mid',
    },
  },
  {
    id: 'startup-mvp-rag',
    title: 'Lean Startup Production MVP',
    industry: 'Early-Stage Startup',
    badge: 'Free-Tier / Low-Cost',
    summary:
      'Solo founder or 2-person team shipping a reliable, citation-backed product knowledge assistant fast.',
    realWorldChallenge:
      'Limited budget (<$50/mo) and zero DevOps bandwidth, yet still needs hybrid search, evals, and tracing.',
    requirements: {
      domain: 'ecommerce',
      dataSources: ['pdfs_tables', 'wiki_drive'],
      dataVolume: 'small',
      updateFrequency: 'static',
      deployment: 'managed_cloud',
      accessControl: 'public',
      compliance: ['none'],
      latencySla: 'fast',
      accuracyNeed: 'high_citations',
      budget: 'bootstrap',
      teamSize: 'solo',
    },
  },
];
