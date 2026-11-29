import type {
  BlueprintLayer,
  ChecklistItem,
  ProductionBlueprint,
  SplitBreakdownItem,
  UserRequirements,
} from '../types/rag';

export function generateBlueprint(req: UserRequirements): ProductionBlueprint {
  const hasScanned = req.dataSources.includes('scanned_ocr');
  const hasPdfTables = req.dataSources.includes('pdfs_tables');
  const hasSql = req.dataSources.includes('sql_structured');
  const hasCode = req.dataSources.includes('code_repos');
  const hasWiki = req.dataSources.includes('wiki_drive');

  const isOnPrem = req.deployment === 'on_prem';
  const isVpc = req.deployment === 'vpc_private';
  const isPrivate = isOnPrem || isVpc;
  const needsRbac = req.accessControl === 'rbac_acl';
  const hasPii = req.compliance.includes('pii') || req.compliance.includes('hipaa_audit');
  const isZeroTolerance = req.accuracyNeed === 'zero_tolerance';
  const isBootstrap = req.budget === 'bootstrap';
  const isEnterprise = req.budget === 'enterprise';

  let complexityLevel: ProductionBlueprint['complexityLevel'] = 'Standard Production';
  if (isBootstrap && req.dataVolume === 'small' && !needsRbac && !isOnPrem) {
    complexityLevel = 'Lean Production';
  } else if (
    isEnterprise ||
    isOnPrem ||
    req.dataVolume === 'large' ||
    isZeroTolerance ||
    (needsRbac && hasSql)
  ) {
    complexityLevel = 'Enterprise Grade';
  }

  let estimatedMonthlyCost = '$150 – $450 / mo';
  if (isBootstrap && !isOnPrem) {
    estimatedMonthlyCost = '$0 – $45 / mo';
  } else if (isEnterprise || isOnPrem) {
    estimatedMonthlyCost = '$1,200 – $4,500+ / mo';
  } else if (req.dataVolume === 'large') {
    estimatedMonthlyCost = '$450 – $1,200 / mo';
  }

  let expectedP95Latency = '1.4s – 2.2s';
  if (req.latencySla === 'ultra_low') {
    expectedP95Latency = '550ms – 850ms';
  } else if (req.latencySla === 'relaxed' || isZeroTolerance) {
    expectedP95Latency = '2.5s – 4.5s';
  }

  const latencySplit: SplitBreakdownItem[] =
    req.latencySla === 'ultra_low'
      ? [
          { label: 'Semantic Cache / Query', value: '80ms', percent: 14 },
          { label: 'Hybrid Vector Search', value: '120ms', percent: 22 },
          { label: 'Fast Rerank + LLM TTFT', value: '380ms', percent: 64 },
        ]
      : [
          { label: 'Query Rewrite + Guardrail', value: '180ms', percent: 15 },
          { label: 'Hybrid Search + Rerank', value: '340ms', percent: 28 },
          { label: 'LLM Generation (TTFT)', value: '680ms', percent: 57 },
        ];

  const costSplit: SplitBreakdownItem[] = isBootstrap
    ? [
        { label: 'Vector DB (Free Tier)', value: '$0 / mo', percent: 0 },
        { label: 'LLM + Embeddings API', value: '$15–35 / mo', percent: 75 },
        { label: 'Hosting (Vercel / Render)', value: '$0–10 / mo', percent: 25 },
      ]
    : isEnterprise || isOnPrem
      ? [
          { label: 'GPU / Self-Hosted LLM', value: '55%', percent: 55 },
          { label: 'Vector Cluster + Workers', value: '30%', percent: 30 },
          { label: 'Observability + Evals', value: '15%', percent: 15 },
        ]
      : [
          { label: 'LLM & Rerank APIs', value: '50%', percent: 50 },
          { label: 'Managed Vector DB', value: '28%', percent: 28 },
          { label: 'API + Workers + Tracing', value: '22%', percent: 22 },
        ];

  const keyDecisions: string[] = [];
  if (needsRbac) {
    keyDecisions.push('Document-level ACL pre-filtering enforced inside Vector DB before LLM sees context.');
  }
  if (hasScanned || hasPdfTables) {
    keyDecisions.push('Layout-aware document parsing + table preservation instead of naive text extraction.');
  }
  if (hasCode) {
    keyDecisions.push('AST-aware code splitting paired with BM25 exact symbol matching.');
  }
  if (isOnPrem) {
    keyDecisions.push('100% self-hosted open-weights embeddings, reranker, and LLM (zero external API calls).');
  } else if (isVpc) {
    keyDecisions.push('Private VPC deployment with zero-data-retention (ZDR) LLM endpoints.');
  }
  if (req.latencySla === 'ultra_low') {
    keyDecisions.push('Redis semantic caching + fast Flash/Mini model routing for sub-second responses.');
  }
  if (isZeroTolerance) {
    keyDecisions.push('Cross-encoder reranking + faithfulness verification gate before returning answers.');
  }
  if (keyDecisions.length === 0) {
    keyDecisions.push('Hybrid search (Dense + BM25) + Cross-Encoder reranking with inline citations.');
  }

  // Layers
  const layer1: BlueprintLayer = (() => {
    if (isOnPrem || hasScanned) {
      const name = isOnPrem ? 'Docling (IBM) + PaddleOCR' : 'Unstructured / Docling + OCR';
      return {
        id: 'ingestion',
        stepNumber: '01',
        title: 'Ingestion & Parsing',
        tagline: 'Clean text, tables, and OCR layouts + incremental sync.',
        quickPick: name,
        quickRole: 'Parser',
        primaryPick: {
          name,
          badge: hasScanned ? 'OCR + Tables' : 'Self-Hosted',
          reason: hasScanned
            ? 'Scanned PDFs and tables break basic readers. Docling + OCR preserves reading order and tables as clean Markdown.'
            : 'Runs locally inside your air-gapped or VPC boundary with accurate table extraction.',
        },
        alternative: {
          name: isOnPrem ? 'Marker + Tesseract' : 'LlamaParse / Azure Doc Intelligence',
          note: isOnPrem ? 'Fast PDF-to-Markdown on GPU.' : 'Managed API for complex multi-column tables.',
        },
        configHighlights: [
          req.updateFrequency === 'realtime'
            ? 'Webhooks / Kafka CDC worker (sub-minute sync)'
            : req.updateFrequency === 'daily'
              ? 'Scheduled daily delta sync (SHA-256 hash diff)'
              : 'Batch ingestion with SHA-256 deduplication',
          hasWiki ? 'Connectors: Nango / Airbyte for Drive, Notion, Confluence' : 'S3/GCS watcher + manifest',
          'Soft-delete propagation so deleted files are removed from Vector DB',
        ],
        productionGotcha: '80% of bad answers come from broken PDF tables or deleted docs still sitting in the index.',
      };
    }

    if (isBootstrap) {
      const name = hasPdfTables ? 'Docling OSS / PyMuPDF4LLM' : 'PyMuPDF4LLM + Unstructured OSS';
      return {
        id: 'ingestion',
        stepNumber: '01',
        title: 'Ingestion & Parsing',
        tagline: 'Zero-cost open-source parsing with hash deduplication.',
        quickPick: name,
        quickRole: 'Parser',
        primaryPick: {
          name,
          badge: 'Free OSS',
          reason: 'Extracts clean Markdown with headings and tables locally in Python without SaaS per-page fees.',
        },
        alternative: {
          name: 'LlamaParse (Free tier: 1k pages/day)',
          note: 'Drop-in upgrade for complex financial PDFs.',
        },
        configHighlights: [
          'SHA-256 hash check to skip unchanged files',
          req.updateFrequency === 'realtime' ? 'FastAPI webhook + async queue' : 'Scheduled GitHub Action / cron',
          'Store `doc_version` & `updated_at` metadata',
        ],
        productionGotcha: 'Never use raw PyPDF2 on multi-column PDFs—it scrambles columns together.',
      };
    }

    const name = hasPdfTables ? 'Docling / LlamaParse + Nango' : 'Unstructured + Airbyte / Nango';
    return {
      id: 'ingestion',
      stepNumber: '01',
      title: 'Ingestion & Parsing',
      tagline: 'Automated connectors with layout-aware parsing and CDC sync.',
      quickPick: name,
      quickRole: 'Parser & Sync',
      primaryPick: {
        name,
        badge: 'Production ETL',
        reason: 'Handles mixed enterprise sources while maintaining incremental sync state and OAuth refresh.',
      },
      alternative: {
        name: 'Custom Celery/Temporal Worker + PyMuPDF4LLM',
        note: 'Lower SaaS cost if you maintain connectors in-house.',
      },
      configHighlights: [
        req.updateFrequency === 'realtime' ? 'Webhook + Temporal/Celery queue' : 'Daily delta sync via `modified_time`',
        hasSql ? 'SQL route: Schema catalog + read-only Text-to-SQL tool' : 'Tables converted to Markdown/JSON',
        'Idempotent upsert + delete keyed by `source_doc_id`',
      ],
      productionGotcha: 'Without idempotent upserts keyed by doc_id, re-runs create duplicate chunks.',
    };
  })();

  const layer2: BlueprintLayer = {
    id: 'chunking',
    stepNumber: '02',
    title: 'Chunking & Metadata',
    tagline: 'Preserve semantic boundaries and attach ACL permission tags.',
    quickPick: hasCode ? 'Tree-sitter AST + Parent-Child' : 'Parent-Child (Small-to-Big)',
    quickRole: 'Chunking',
    primaryPick: {
      name: hasCode ? 'Tree-sitter AST + Parent-Child' : 'Structure-Aware + Parent-Child',
      badge: hasCode ? 'Code-Native' : 'High Precision',
      reason: hasCode
        ? 'Splits code at function/class boundaries instead of mid-line, keeping imports intact.'
        : 'Embeds small 300-token child chunks for sharp search, passes 1,200-token parent section to LLM.',
    },
    alternative: {
      name: 'Markdown Header + Recursive Splitter (512 tok)',
      note: 'Simpler baseline for clean wiki/help articles.',
    },
    configHighlights: [
      'Inject document title + heading path into every chunk',
      needsRbac ? 'ACL metadata: `allowed_groups[]`, `tenant_id`' : 'Metadata: `source_url`, `page_no`, `updated_at`',
      hasPdfTables ? 'Keep tables atomic as single chunks' : '10–15% overlap only inside same section',
    ],
    productionGotcha: 'Chunks without document titles lose context ("15 days leave" — for which country?).',
  };

  const layer3: BlueprintLayer = (() => {
    const embed = isOnPrem
      ? 'BGE-M3 (Self-Hosted)'
      : isBootstrap
        ? 'text-embedding-3-small'
        : 'text-embedding-3-large / Cohere v3';

    if (isBootstrap) {
      return {
        id: 'vectordb',
        stepNumber: '03',
        title: 'Embeddings & Vector DB',
        tagline: 'Hybrid vector + BM25 keyword search on a free tier.',
        quickPick: `Qdrant Free / pgvector + ${embed}`,
        quickRole: 'Vector DB',
        primaryPick: {
          name: 'Qdrant Cloud (1GB Free) or Supabase pgvector',
          badge: 'Hybrid + Free',
          reason: 'Native Dense + Sparse (BM25) hybrid search and fast payload filtering for $0.',
        },
        alternative: {
          name: 'Pinecone Serverless / SQLite-vec',
          note: 'Pay-as-you-go with zero cluster management.',
        },
        configHighlights: [
          `Embedding: ${embed}`,
          'Hybrid: Dense Vector + BM25 sparse vectors',
          'Scalar int8 quantization (4x less RAM)',
        ],
        productionGotcha: 'Never use in-memory Chroma or local JSON in prod—data vanishes on restart.',
      };
    }

    const db = isPrivate ? 'Qdrant (VPC / Self-Hosted)' : 'Qdrant Cloud / Weaviate';
    return {
      id: 'vectordb',
      stepNumber: '03',
      title: 'Embeddings & Vector DB',
      tagline: 'Enterprise hybrid index with sub-10ms ACL pre-filtering.',
      quickPick: `${db} + ${embed}`,
      quickRole: 'Vector DB',
      primaryPick: {
        name: db,
        badge: needsRbac ? 'ACL Pre-Filter' : 'Hybrid Native',
        reason: isPrivate
          ? 'Single Rust binary/Docker container in your VPC with native HNSW + BM25 and <10ms RBAC filtering.'
          : 'Native Dense + Sparse search with built-in RRF fusion.',
      },
      alternative: {
        name: req.dataVolume === 'large' ? 'Milvus / OpenSearch' : 'PostgreSQL (pgvectorscale)',
        note: req.dataVolume === 'large' ? 'Distributed shards for 10M+ vectors.' : 'Great if you already run Postgres.',
      },
      configHighlights: [
        `Embedding: ${embed}`,
        needsRbac ? 'Index `allowed_groups` as keyword payload index' : 'Tuned HNSW (`m=16, ef_construct=128`)',
        'Store `embedding_model_version` for zero-downtime re-indexing',
      ],
      productionGotcha: 'Post-filtering RBAC returns empty results. Always pre-filter inside the Vector DB.',
    };
  })();

  const layer4: BlueprintLayer = {
    id: 'retrieval',
    stepNumber: '04',
    title: 'Retrieval & Reranking',
    tagline: 'Rewrite queries, fuse hybrid search, and rerank top results.',
    quickPick: isOnPrem ? 'Hybrid RRF + BGE-Reranker-v2' : 'Hybrid RRF + Cohere Rerank 3.5',
    quickRole: 'Reranker',
    primaryPick: {
      name: isOnPrem ? 'Hybrid RRF + BGE-Reranker-v2-m3' : 'Query Rewrite + Hybrid RRF + Cohere Rerank 3.5',
      badge: isZeroTolerance ? 'Max Precision' : '2-Stage Search',
      reason: 'Retrieving top 30 hybrid candidates and reranking to top 6 is the highest-ROI accuracy upgrade.',
    },
    alternative: {
      name: 'FlashRank / Jina Reranker v2',
      note: 'Fast local CPU reranker or strong multilingual option.',
    },
    configHighlights: [
      'Multi-turn coreference rewrite ("it", "that policy")',
      'Top 30 Dense+BM25 → Rerank to Top 5–6',
      'Score threshold (< 0.25 → say "Not found")',
    ],
    productionGotcha: 'Sending 20 un-reranked chunks causes "Lost in the Middle" hallucinations.',
  };

  const layer5: BlueprintLayer = {
    id: 'generation',
    stepNumber: '05',
    title: 'LLM & Guardrails',
    tagline: 'Strict citations, prompt-injection defense, and semantic caching.',
    quickPick: isOnPrem
      ? 'Qwen 2.5 70B (vLLM)'
      : req.latencySla === 'ultra_low'
        ? 'Gemini 2.5 Flash + Redis Cache'
        : isZeroTolerance
          ? 'Claude 3.7 Sonnet / Gemini Pro'
          : 'Gemini 2.5 Flash / GPT-4o-mini',
    quickRole: 'LLM Engine',
    primaryPick: {
      name: isOnPrem
        ? 'Qwen 2.5 / Llama 3.3 70B via vLLM'
        : req.latencySla === 'ultra_low'
          ? 'Gemini 2.5 Flash (Primary) + Claude Haiku (Fallback)'
          : isZeroTolerance
            ? 'Claude 3.7 Sonnet / Gemini 2.5 Pro (Primary) + GPT-4o (Fallback)'
            : 'GPT-4o-mini / Gemini 2.5 Flash (with Pro routing)',
      badge: isOnPrem ? 'Self-Hosted' : 'Fallback Ready',
      reason: isOnPrem
        ? 'vLLM serves open-weights models with continuous batching inside your network.'
        : 'Dual-provider routing via LiteLLM prevents outages during API rate-limit spikes.',
    },
    alternative: {
      name: isOnPrem ? 'Ollama (Small scale)' : 'AWS Bedrock / Azure OpenAI (ZDR)',
      note: 'Zero-data-retention enterprise endpoints with BAA/SOC2.',
    },
    configHighlights: [
      'Strict grounding prompt with inline `[doc, page]` citations',
      hasPii ? 'Microsoft Presidio PII redaction + injection guard' : 'Input prompt-injection classifier',
      req.latencySla === 'ultra_low' || isBootstrap ? 'Redis Semantic Cache (>0.95 cosine)' : 'Streaming SSE responses',
    ],
    productionGotcha: 'Single LLM provider without fallback will take your app down during outages.',
  };

  const layer6: BlueprintLayer = {
    id: 'evaluation',
    stepNumber: '06',
    title: 'Evaluation & CI Gates',
    tagline: 'Measure retrieval recall and hallucination before every deploy.',
    quickPick: isBootstrap ? 'Promptfoo + RAGAS' : 'RAGAS / DeepEval CI',
    quickRole: 'Evaluations',
    primaryPick: {
      name: isBootstrap ? 'Promptfoo + RAGAS (OSS)' : 'RAGAS / DeepEval + GitHub Actions Gate',
      badge: 'Anti-Hallucination',
      reason: 'Separately scores Retrieval (Recall@K) and Generation (Faithfulness) so you know what broke.',
    },
    alternative: {
      name: 'Arize Phoenix / Braintrust',
      note: 'Visual side-by-side prompt & chunking comparison.',
    },
    configHighlights: [
      `Golden dataset: ${isZeroTolerance ? '200+ expert-verified Q&A' : '50–100 real Q&A pairs'}`,
      'Retrieval KPI: Recall@10 >= 85%',
      'Generation KPI: Faithfulness >= 0.90',
    ],
    productionGotcha: 'Changing chunk size by "vibes" fixes 1 bug and silently breaks 10 other queries.',
  };

  const layer7: BlueprintLayer = {
    id: 'observability',
    stepNumber: '07',
    title: 'Observability & Feedback',
    tagline: 'Trace every query, retrieved chunks, latency, and token cost.',
    quickPick: 'Langfuse (Tracing)',
    quickRole: 'Tracing',
    primaryPick: {
      name: isOnPrem || isBootstrap ? 'Langfuse (Self-Hosted / Free Cloud)' : 'Langfuse / Arize Phoenix',
      badge: 'Full Trace',
      reason: 'Logs exact retrieved chunks, rerank scores, latency, and cost per request.',
    },
    alternative: {
      name: 'OpenTelemetry + Datadog / Grafana',
      note: 'Use if your org already standardizes on Datadog.',
    },
    configHighlights: [
      'Attach `trace_id` to UI Thumbs Up/Down buttons',
      'Pipe bad answers weekly into Golden Eval Dataset',
      'Alert on P95 latency spikes or empty retrieval >15%',
    ],
    productionGotcha: 'Without chunk-level traces, debugging a wrong answer is pure guesswork.',
  };

  const layer8: BlueprintLayer = isBootstrap
    ? {
        id: 'infra',
        stepNumber: '08',
        title: 'Backend & Hosting',
        tagline: 'Ship fast with $0 fixed server cost and Docker portability.',
        quickPick: 'FastAPI (Render) + Vercel',
        quickRole: 'Hosting',
        primaryPick: {
          name: 'FastAPI (Render/Cloud Run) + React (Vercel)',
          badge: 'Free Tier',
          reason: 'Python FastAPI unlocks Docling/RAGAS/LiteLLM while React deploys free on Vercel.',
        },
        alternative: {
          name: 'Next.js Full-Stack + Supabase',
          note: 'Single TypeScript repo for simpler docs.',
        },
        configHighlights: [
          'Auth: Clerk / Supabase Auth free tier',
          'Async ingestion worker (never block `/chat`)',
          'Dockerfile ready for cloud migration',
        ],
        productionGotcha: 'Never parse PDFs inside the `/chat` request—always offload to a worker.',
      }
    : {
        id: 'infra',
        stepNumber: '08',
        title: 'Backend & Hosting',
        tagline: 'Scalable API gateway, async workers, SSO, and IaC.',
        quickPick: isOnPrem ? 'FastAPI + Celery + K8s' : 'FastAPI + Temporal + Cloud Run/ECS',
        quickRole: 'Infra',
        primaryPick: {
          name: isOnPrem ? 'FastAPI + Celery + Kubernetes (On-Prem)' : 'FastAPI + Temporal + Cloud Run / ECS',
          badge: isPrivate ? 'VPC / On-Prem' : 'Auto-Scale',
          reason: 'Separates low-latency streaming API pods from heavy CPU/GPU ingestion workers.',
        },
        alternative: {
          name: 'LiteLLM Proxy + Terraform',
          note: 'Centralized model routing and per-team cost quotas.',
        },
        configHighlights: [
          'Enterprise SSO (Okta / Azure AD) mapped to Vector ACLs',
          'Per-tenant rate limiting & token budgets',
          'Terraform / Helm for staging & prod',
        ],
        productionGotcha: 'Unprotected endpoints without rate limits can trigger runaway LLM bills.',
      };

  const checklist: ChecklistItem[] = [
    { id: 'c1', phase: 'Data & Security', text: 'Incremental sync + delete propagation (no orphan vectors).', critical: true },
    {
      id: 'c2',
      phase: 'Data & Security',
      text: needsRbac ? 'DB-level ACL pre-filtering verified across user roles.' : 'Source metadata & timestamps attached.',
      critical: needsRbac,
    },
    { id: 'c3', phase: 'Data & Security', text: 'Tables & headings preserved on worst real PDFs.', critical: true },
    { id: 'c4', phase: 'Retrieval & Quality', text: 'Hybrid search (Dense + BM25) + Reranker active.', critical: true },
    { id: 'c5', phase: 'Retrieval & Quality', text: 'Min score threshold set for graceful "I don\'t know".', critical: true },
    { id: 'c6', phase: 'Retrieval & Quality', text: 'Inline citations verifiable against source docs.', critical: req.accuracyNeed !== 'best_effort' },
    { id: 'c7', phase: 'Eval & Ops', text: 'Golden eval dataset (50+ Q&A) running in CI.', critical: true },
    { id: 'c8', phase: 'Eval & Ops', text: 'End-to-end tracing + Thumbs Up/Down wired.', critical: true },
    { id: 'c9', phase: 'Eval & Ops', text: 'Fallback LLM provider + cost alerts configured.', critical: false },
  ];

  const domainLabels: Record<UserRequirements['domain'], string> = {
    enterprise_kb: 'Enterprise Knowledge & Policy RAG',
    customer_support: 'Customer Support Copilot RAG',
    legal_finance: 'FinTech / Legal Audit-Grade RAG',
    engineering_code: 'Engineering & Codebase RAG',
    healthcare: 'Clinical / Healthcare Compliant RAG',
    ecommerce: 'Product & Catalog Assistant RAG',
  };

  return {
    architectureTitle: domainLabels[req.domain],
    architectureSummary: `${complexityLevel} stack for ${
      req.dataVolume === 'small' ? '<10K' : req.dataVolume === 'medium' ? '10K–500K' : '500K+'
    } docs · ${req.deployment.replace('_', ' ')} · ${req.accuracyNeed.replace('_', ' ')}`,
    estimatedMonthlyCost,
    expectedP95Latency,
    complexityLevel,
    keyDecisions,
    latencySplit,
    costSplit,
    layers: [layer1, layer2, layer3, layer4, layer5, layer6, layer7, layer8],
    checklist,
  };
}

export function blueprintToMarkdown(req: UserRequirements, bp: ProductionBlueprint): string {
  const lines: string[] = [
    `# ${bp.architectureTitle}`,
    `> ${bp.architectureSummary}`,
    '',
    `- **Complexity:** ${bp.complexityLevel}`,
    `- **Est. Monthly Cost:** ${bp.estimatedMonthlyCost}`,
    `- **Expected P95 Latency:** ${bp.expectedP95Latency}`,
    `- **Deployment:** ${req.deployment} | **Access Control:** ${req.accessControl} | **Budget:** ${req.budget}`,
    '',
    '## Key Architectural Decisions',
    ...bp.keyDecisions.map((d) => `- ${d}`),
    '',
    '## 0-to-End Production Stack',
    '',
  ];

  for (const layer of bp.layers) {
    lines.push(`### ${layer.stepNumber}. ${layer.title} (${layer.quickPick})`);
    lines.push(`- **Primary Pick:** ${layer.primaryPick.name} (${layer.primaryPick.badge}) — ${layer.primaryPick.reason}`);
    lines.push(`- **Alternative:** ${layer.alternative.name} — ${layer.alternative.note}`);
    for (const h of layer.configHighlights) lines.push(`  - ${h}`);
    lines.push(`- **Gotcha:** ${layer.productionGotcha}`);
    lines.push('');
  }

  lines.push('## Production Checklist');
  for (const item of bp.checklist) {
    lines.push(`- [ ] **[${item.phase}]** ${item.text}`);
  }

  return lines.join('\n');
}
