import { useState } from 'react';
import { X, Wrench, ArrowRight } from 'lucide-react';

interface TroubleshooterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToLayer: (layerId: string) => void;
}

interface FailureCase {
  id: string;
  symptom: string;
  layerId: string;
  layerLabel: string;
  rootCause: string;
  fix: string;
}

const FAILURE_CASES: FailureCase[] = [
  {
    id: 'hallucination',
    symptom: 'Bot answers confidently with wrong / made-up numbers',
    layerId: 'retrieval',
    layerLabel: '04 Retrieval & 06 Evals',
    rootCause: 'Low-relevance chunks are passed to the LLM without a reranker threshold or faithfulness check.',
    fix: 'Add Cross-Encoder Reranking (Top 30 → Top 6), drop chunks below score 0.25, and enforce "Say I don\'t know if missing" in system prompt.',
  },
  {
    id: 'tables',
    symptom: 'PDF tables, pricing slabs, or multi-column layouts break',
    layerId: 'ingestion',
    layerLabel: '01 Ingestion & 02 Chunking',
    rootCause: 'Naive PDF readers (PyPDF2) merge columns horizontally and fixed-size splitters cut tables in half.',
    fix: 'Switch to Docling or LlamaParse to export tables as atomic Markdown/HTML blocks and keep each table in a single chunk.',
  },
  {
    id: 'exact-ids',
    symptom: 'Exact error codes (ERR_4012), SKUs, or names are missed',
    layerId: 'vectordb',
    layerLabel: '03 Vector DB',
    rootCause: 'Pure dense vector embeddings capture semantic meaning, not exact alphanumeric tokens.',
    fix: 'Enable Hybrid Search (Dense + BM25/SPLADE sparse vectors) fused via Reciprocal Rank Fusion (RRF).',
  },
  {
    id: 'stale-docs',
    symptom: 'Bot still quotes deleted or outdated company policies',
    layerId: 'ingestion',
    layerLabel: '01 Ingestion Sync',
    rootCause: 'Ingestion only appends new chunks without deleting old vectors for updated/removed `doc_id`s.',
    fix: 'Implement idempotent upserts: delete existing points by `doc_id` before inserting new chunks, and propagate source deletes.',
  },
  {
    id: 'slow-latency',
    symptom: 'Responses take 4–6+ seconds (users drop off)',
    layerId: 'generation',
    layerLabel: '05 LLM & Caching',
    rootCause: 'Large uncached prompts sent to heavy reasoning models synchronously.',
    fix: 'Add Redis Semantic Cache (>0.95 cosine) for frequent queries, stream tokens via SSE, and route simple queries to Flash/Mini models.',
  },
  {
    id: 'acl-leak',
    symptom: 'User sees info from restricted HR / Finance docs (or gets 0 results)',
    layerId: 'chunking',
    layerLabel: '02 Metadata & 03 DB Filter',
    rootCause: 'Missing `allowed_groups` metadata or post-filtering top-K results after vector search.',
    fix: 'Attach `allowed_groups[]` at chunking time and enforce DB-level pre-filtering inside Qdrant/pgvector before scoring.',
  },
];

export function TroubleshooterModal({
  isOpen,
  onClose,
  onJumpToLayer,
}: TroubleshooterModalProps) {
  const [selectedId, setSelectedId] = useState<string>(FAILURE_CASES[0].id);

  if (!isOpen) return null;

  const active = FAILURE_CASES.find((f) => f.id === selectedId) ?? FAILURE_CASES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="animate-fade-in flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-hairline bg-card">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Wrench className="h-4 w-4 text-accent" />
            <div>
              <h3 className="text-sm font-semibold text-primary">RAG Failure Troubleshooter</h3>
              <p className="text-xs text-muted">
                Click any production symptom to see the root cause and exact fix.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-hairline p-1.5 text-muted hover:border-hover hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Symptoms List */}
          <div className="border-b border-hairline p-3 space-y-1.5 md:col-span-5 md:border-b-0 md:border-r">
            {FAILURE_CASES.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs transition ${
                    isSelected
                      ? 'border-accent bg-accent-soft font-medium text-primary'
                      : 'border-transparent text-secondary hover:bg-subtle hover:text-primary'
                  }`}
                >
                  {item.symptom}
                </button>
              );
            })}
          </div>

          {/* Diagnosis Detail */}
          <div className="flex flex-col justify-between p-5 space-y-4 md:col-span-7">
            <div className="space-y-4">
              <div>
                <span className="rounded border border-hairline bg-subtle px-2 py-0.5 font-mono text-[10px] text-accent">
                  Where to fix: {active.layerLabel}
                </span>
                <h4 className="mt-2 text-sm font-semibold text-primary">{active.symptom}</h4>
              </div>

              <div className="rounded-lg border border-hairline bg-canvas p-3.5 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Root Cause
                </div>
                <p className="text-xs leading-relaxed text-secondary">{active.rootCause}</p>
              </div>

              <div className="rounded-lg border border-accent bg-accent-soft p-3.5 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent">
                  Production Fix
                </div>
                <p className="text-xs leading-relaxed text-primary">{active.fix}</p>
              </div>
            </div>

            <button
              onClick={() => {
                onJumpToLayer(active.layerId);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
            >
              <span>Inspect Layer in Blueprint</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
