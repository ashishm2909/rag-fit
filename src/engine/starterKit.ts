import type { UserRequirements } from '../types/rag';

export interface StarterFile {
  filename: string;
  language: string;
  description: string;
  content: string;
}

export function generateStarterKit(req: UserRequirements): StarterFile[] {
  const isOnPrem = req.deployment === 'on_prem';
  const isPrivate = isOnPrem || req.deployment === 'vpc_private';
  const needsRbac = req.accessControl === 'rbac_acl';
  const hasScanned = req.dataSources.includes('scanned_ocr');
  const hasPii = req.compliance.includes('pii') || req.compliance.includes('hipaa_audit');
  const needsCache = req.latencySla === 'ultra_low' || req.budget === 'bootstrap';

  // 1. requirements.txt
  const deps: string[] = [
    '# Core API & Async',
    'fastapi>=0.115.0',
    'uvicorn[standard]>=0.32.0',
    'pydantic>=2.9.0',
    '',
    '# Document Parsing',
    hasScanned ? 'docling>=2.10.0\npaddleocr>=2.8.0' : 'docling>=2.10.0\npymupdf4llm>=0.0.17',
    '',
    '# Vector DB & Hybrid Search',
    'qdrant-client>=1.12.0',
    'fastembed>=0.4.0  # Local BM25 sparse vectors',
    '',
    '# LLM, Embeddings & Reranking',
    isOnPrem ? 'vllm>=0.6.3\nFlagEmbedding>=1.2.10' : 'litellm>=1.52.0\ncohere>=5.11.0',
  ];

  if (hasPii) {
    deps.push('', '# PII Guardrails', 'presidio-analyzer>=2.2.35', 'presidio-anonymizer>=2.2.35');
  }
  if (needsCache) {
    deps.push('', '# Semantic Cache', 'redis>=5.2.0');
  }
  deps.push('', '# Evaluation & Observability', 'ragas>=0.2.6', 'langfuse>=2.53.0');

  // 2. docker-compose.yml
  const composeServices: string[] = [
    'services:',
    '  qdrant:',
    '    image: qdrant/qdrant:latest',
    '    ports:',
    '      - "6333:6333"',
    '    volumes:',
    '      - qdrant_data:/qdrant/storage',
  ];

  if (needsCache) {
    composeServices.push(
      '',
      '  redis:',
      '    image: redis:7-alpine',
      '    ports:',
      '      - "6379:6379"',
    );
  }

  if (isPrivate || req.budget === 'bootstrap') {
    composeServices.push(
      '',
      '  langfuse:',
      '    image: langfuse/langfuse:latest',
      '    ports:',
      '      - "3000:3000"',
      '    environment:',
      '      - NEXTAUTH_SECRET=change-me-in-prod',
      '      - SALT=change-me-in-prod',
    );
  }

  composeServices.push('', 'volumes:', '  qdrant_data:');

  // 3. .env.example
  const envVars: string[] = [
    `# Environment for ${req.domain} (${req.deployment})`,
    isPrivate ? 'QDRANT_URL=http://localhost:6333' : 'QDRANT_URL=https://your-cluster.qdrant.io',
    'QDRANT_API_KEY=your-qdrant-key',
  ];

  if (!isOnPrem) {
    envVars.push(
      'OPENAI_API_KEY=sk-...',
      'GEMINI_API_KEY=AIza...',
      'COHERE_API_KEY=...  # For Cohere Rerank 3.5',
    );
  } else {
    envVars.push('VLLM_BASE_URL=http://localhost:8000/v1', 'LOCAL_MODEL=Qwen/Qwen2.5-72B-Instruct');
  }

  if (needsCache) {
    envVars.push('REDIS_URL=redis://localhost:6379/0');
  }
  envVars.push('LANGFUSE_PUBLIC_KEY=pk-lf-...', 'LANGFUSE_SECRET_KEY=sk-lf-...');

  // 4. pipeline.py
  const pipelineCode = `"""
Production RAG Pipeline Skeleton (${req.domain})
Deployment: ${req.deployment} | Access Control: ${req.accessControl}
"""
import os
from qdrant_client import QdrantClient, models
${isOnPrem ? 'from openai import OpenAI  # Points to local vLLM' : 'import litellm\nimport cohere'}
from langfuse.decorators import observe

qdrant = QdrantClient(url=os.getenv("QDRANT_URL"), api_key=os.getenv("QDRANT_API_KEY"))
${isOnPrem ? 'llm = OpenAI(base_url=os.getenv("VLLM_BASE_URL"), api_key="local")' : 'co = cohere.Client(os.getenv("COHERE_API_KEY"))'}

COLLECTION = "${req.domain}_docs"

@observe()
def query_rag(question: str${needsRbac ? ', user_groups: list[str]' : ''}) -> dict:
    # 1. Embed query (Dense + Sparse BM25)
    dense_vec = embed_dense(question)
    sparse_vec = embed_sparse(question)

    # 2. Hybrid Search${needsRbac ? ' with mandatory DB-level ACL pre-filter' : ''}
    ${
      needsRbac
        ? `acl_filter = models.Filter(
        must=[models.FieldCondition(key="allowed_groups", match=models.MatchAny(any=user_groups))]
    )`
        : 'acl_filter = None'
    }

    candidates = qdrant.query_points(
        collection_name=COLLECTION,
        prefetch=[
            models.Prefetch(query=dense_vec, using="dense", limit=30, filter=acl_filter),
            models.Prefetch(query=sparse_vec, using="bm25", limit=30, filter=acl_filter),
        ],
        query=models.FusionQuery(fusion=models.Fusion.RRF),
        limit=30,
    ).points

    if not candidates:
        return {"answer": "I do not have access to relevant documents.", "citations": []}

    # 3. Cross-Encoder Reranking (Top 30 -> Top 6)
    docs = [p.payload["text"] for p in candidates]
    ${
      isOnPrem
        ? 'top_docs = local_bge_rerank(question, docs, top_n=6)'
        : 'reranked = co.rerank(model="rerank-v3.5", query=question, documents=docs, top_n=6)\n    top_docs = [candidates[r.index] for r in reranked.results if r.relevance_score >= 0.25]'
    }

    if not top_docs:
        return {"answer": "I don't have enough verified context to answer this.", "citations": []}

    # 4. Grounded LLM Generation with inline citations
    context = "\\n\\n".join(f"[{p.payload['doc_id']} p.{p.payload.get('page', 1)}] {p.payload['text']}" for p in top_docs)
    prompt = f"Answer ONLY using the context below. Cite [doc_id p.X].\\n\\nContext:\\n{context}\\n\\nQuestion: {question}"

    ${
      isOnPrem
        ? 'resp = llm.chat.completions.create(model=os.getenv("LOCAL_MODEL"), messages=[{"role": "user", "content": prompt}])\n    answer = resp.choices[0].message.content'
        : `resp = litellm.completion(
        model="${req.latencySla === 'ultra_low' ? 'gemini/gemini-2.5-flash' : 'gpt-4o-mini'}",
        fallbacks=["anthropic/claude-3-5-haiku-latest"],
        messages=[{"role": "user", "content": prompt}],
    )
    answer = resp.choices[0].message.content`
    }
    return {"answer": answer, "citations": [p.payload["doc_id"] for p in top_docs]}
`;

  // 5. ingest.py
  const ingestCode = `"""
Production RAG Ingestion Worker (${req.domain})
Features: Layout-aware parsing, SHA-256 deduplication, Dense+BM25 hybrid upsert${needsRbac ? ', ACL tagging' : ''}.
"""
import hashlib
import os
from docling.document_converter import DocumentConverter
from qdrant_client import QdrantClient, models

qdrant = QdrantClient(url=os.getenv("QDRANT_URL"), api_key=os.getenv("QDRANT_API_KEY"))
converter = DocumentConverter()
COLLECTION = "${req.domain}_docs"

def file_hash(path: str) -> str:
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()

def ingest_document(file_path: str, doc_id: str${needsRbac ? ', allowed_groups: list[str]' : ''}) -> None:
    content_hash = file_hash(file_path)

    # 1. Parse layout & tables cleanly to Markdown
    result = converter.convert(file_path)
    markdown_text = result.document.export_to_markdown()

    # 2. Structure-aware / Parent-Child chunking
    chunks = split_markdown_with_headers(markdown_text, child_tokens=350, parent_tokens=1200)

    # 3. Delete stale chunks for this doc_id before upserting (prevents orphan vectors)
    qdrant.delete(
        collection_name=COLLECTION,
        points_selector=models.FilterSelector(
            filter=models.Filter(must=[models.FieldCondition(key="doc_id", match=models.MatchValue(value=doc_id))])
        ),
    )

    # 4. Upsert Dense + Sparse BM25 vectors with metadata
    points = []
    for idx, chunk in enumerate(chunks):
        points.append(
            models.PointStruct(
                id=f"{doc_id}_{idx}",
                vector={"dense": embed_dense(chunk["child"]), "bm25": embed_sparse(chunk["child"])},
                payload={
                    "doc_id": doc_id,
                    "content_hash": content_hash,
                    "text": chunk["parent"],  # Small-to-big: search child, return parent
                    "page": chunk.get("page", 1),
                    ${needsRbac ? '"allowed_groups": allowed_groups,' : ''}
                },
            )
        )
    qdrant.upsert(collection_name=COLLECTION, points=points)
`;

  // 6. DEPLOY.md
  const deployGuide = `# Free / Low-Cost Production Deployment Guide (${req.domain})

## 1. Vector Database (Qdrant)
${
  isPrivate
    ? `- Run Qdrant inside your VPC/On-Prem using Docker:\n  \`\`\`bash\n  docker compose up -d qdrant\n  \`\`\``
    : `- Create a free **1GB Forever-Free Cluster** on [Qdrant Cloud](https://cloud.qdrant.io).\n- Copy \`QDRANT_URL\` and \`QDRANT_API_KEY\` into \`.env\`.`
}

## 2. Backend API (FastAPI)
- Deploy \`pipeline.py\` + FastAPI on **Render** (Free tier), **Railway**, or **Google Cloud Run** (generous free monthly quota).
- Run \`ingest.py\` as a scheduled cron job or async background worker — **never** inside the \`/chat\` request.

## 3. Observability (Langfuse)
${
  isPrivate
    ? `- Self-host via \`docker compose up -d langfuse\` on port \`3000\`.`
    : `- Sign up for **Langfuse Cloud Free Tier** (50k observations/mo free) and set \`LANGFUSE_PUBLIC_KEY\` + \`LANGFUSE_SECRET_KEY\`.`
}

## 4. Frontend Hosting ($0/month)
- Push your React/Vite frontend to GitHub.
- Connect repo to **Vercel**, **Netlify**, or **Cloudflare Pages** (Build: \`npm run build\`, Output: \`dist\`).
`;

  // 7. eval_dataset.json
  const evalDataset = JSON.stringify(
    [
      {
        question: 'What is the maximum annual leave carry-over policy?',
        expected_doc_ids: ['hr_policy_2026.pdf'],
        ground_truth: 'Up to 10 unused days can be carried over to Q1 of the next year.',
        ...(needsRbac ? { test_user_groups: ['employee_india'] } : {}),
      },
      {
        question: 'What is the CEO executive bonus structure?',
        expected_doc_ids: [],
        ground_truth: needsRbac
          ? 'Access denied / I do not have access to relevant documents.'
          : 'I do not have enough verified context to answer this.',
        ...(needsRbac ? { test_user_groups: ['intern'] } : {}),
      },
    ],
    null,
    2,
  );

  const baseFiles: StarterFile[] = [
    {
      filename: 'pipeline.py',
      language: 'python',
      description: 'Online query skeleton: Hybrid RRF, ACL pre-filtering, Reranking & Tracing.',
      content: pipelineCode,
    },
    {
      filename: 'ingest.py',
      language: 'python',
      description: 'Offline ingestion worker: Docling parsing, Parent-Child chunking, SHA-256 dedup & delete sync.',
      content: ingestCode,
    },
    {
      filename: 'requirements.txt',
      language: 'text',
      description: 'Exact Python packages tailored to your chosen parsers, Vector DB, LLM, and Evals.',
      content: deps.join('\n'),
    },
    {
      filename: 'docker-compose.yml',
      language: 'yaml',
      description: 'Local / VPC containers for Qdrant' + (needsCache ? ', Redis' : '') + ' & Langfuse.',
      content: composeServices.join('\n'),
    },
    {
      filename: '.env.example',
      language: 'env',
      description: 'Required environment variables for your deployment boundary.',
      content: envVars.join('\n'),
    },
    {
      filename: 'eval_dataset.json',
      language: 'json',
      description: 'Golden Q&A template for RAGAS / Promptfoo CI regression tests.',
      content: evalDataset,
    },
    {
      filename: 'DEPLOY.md',
      language: 'markdown',
      description: 'Step-by-step free/low-cost deployment checklist.',
      content: deployGuide,
    },
  ];

  // 8. setup.sh (one-command bootstrapper)
  const setupScript = [
    '#!/usr/bin/env bash',
    'set -e',
    `PROJECT_DIR="${req.domain}-rag-prod"`,
    'mkdir -p "$PROJECT_DIR" && cd "$PROJECT_DIR"',
    '',
    ...baseFiles.map(
      (f) => `cat <<'EOF' > ${f.filename}\n${f.content.trimEnd()}\nEOF\n`,
    ),
    'cp .env.example .env',
    'echo "✅ Created $PROJECT_DIR with all starter files! Next: python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt"',
  ].join('\n');

  return [
    {
      filename: 'setup.sh',
      language: 'bash',
      description: 'Run `bash setup.sh` to create the entire project folder and all files in one command.',
      content: setupScript,
    },
    ...baseFiles,
  ];
}
