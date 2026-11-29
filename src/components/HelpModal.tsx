import { useState } from 'react';
import { X, HelpCircle, BookOpen, AlertTriangle, Lightbulb } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type HelpTab = 'glossary' | 'notes' | 'warnings';

const GLOSSARY_ITEMS = [
  {
    term: 'RAG (Retrieval-Augmented Generation)',
    meaning:
      'LLM ko pehle aapke company documents se sahi context dhoondh kar dena, taaki wo hawa mein guess karne ke bajaye real data se jawab de.',
  },
  {
    term: 'Chunking (Parent-Child)',
    meaning:
      'Bade PDF ko chhote tukdon (chunks) mein todna. Search chhote tukde par hoti hai (accurate match), par LLM ko bada parent paragraph bheja jata hai (poora context).',
  },
  {
    term: 'Embeddings & Vector DB',
    meaning:
      'Text ko numbers (vectors) mein convert karke store karna taaki meaning ke basis par fast search ho sake (jaise Qdrant ya pgvector).',
  },
  {
    term: 'Hybrid Search (Dense + BM25)',
    meaning:
      'Semantic meaning search (Dense) + exact keyword search (BM25) dono ek saath chalana. Isse error codes (ERR_4012) aur product IDs miss nahi hote.',
  },
  {
    term: 'Reranker (Cross-Encoder)',
    meaning:
      'Vector DB se aaye top 30 results ko dobara dhyan se score karke sirf top 5–6 best chunks LLM ko bhejna. Accuracy sabse zyada yahin badhti hai.',
  },
  {
    term: 'RBAC / ACL Pre-filtering',
    meaning:
      'User ke permissions check karke sirf wahi documents search karna jo usko allowed hain — taaki HR ya Finance ka private data leak na ho.',
  },
  {
    term: 'Semantic Cache (Redis)',
    meaning:
      'Agar koi user wahi ya milta-julta sawaal dobara pooche, to LLM call karne ke bajaye Redis se <150ms mein cached answer de dena (cost + speed bachti hai).',
  },
  {
    term: 'P95 Latency',
    meaning:
      '100 mein se 95 requests kitni der mein jawab deti hain. Production chat apps ke liye 2 seconds se kam achha mana jata hai.',
  },
  {
    term: 'Faithfulness / RAGAS Evals',
    meaning:
      'Automated check jo verify karta hai ki LLM ka jawab 100% diye gaye documents se hi bana hai aur usne kuch apne mann se (hallucinate) nahi likha.',
  },
];

const IMPORTANT_NOTES = [
  {
    title: '80% Time Data & Retrieval Par Lagta Hai, Prompting Par Nahi',
    detail:
      'Real firms mein LLM prompt sirf 10–15% kaam hota hai. Asli quality PDF parsing (tables/OCR), smart chunking, hybrid search aur reranking se aati hai.',
  },
  {
    title: 'Hamesha Golden Eval Dataset Se Start Karein',
    detail:
      'Production mein deploy karne se pehle 50–100 real questions + unke expected answers/docs ka test set banayein. Bina evals ke chunk size badalna andhere mein teer chalane jaisa hai.',
  },
  {
    title: 'Chunk Mein Document Title Aur Page Number Inject Karein',
    detail:
      'Har chunk ke start mein `[Doc: HR Policy | Section: Leave | Page: 4]` zaroor jodein, warna LLM ko pata hi nahi chalega ki "15 days limit" kis policy ki baat kar raha hai.',
  },
  {
    title: 'Streaming (SSE) + Citations UX Zaroori Hai',
    detail:
      'User ko 3 second wait karane ke bajaye pehle 400ms mein text stream hona shuru ho jana chahiye, aur clickable source citations hone chahiye taaki user verify kar sake.',
  },
];

const CRITICAL_WARNINGS = [
  {
    title: 'Warning: Kabhi Bhi Post-Filtering RBAC Mat Use Karo',
    detail:
      'Agar aap pehle top 10 chunks nikalte ho aur baad mein unauthorized chunks delete karte ho, to user ko 0 results milenge. Hamesha Vector DB query ke andar pre-filter lagao.',
  },
  {
    title: 'Warning: Deleted / Updated Files Ke Orphan Vectors Mat Chhodo',
    detail:
      'Agar Google Drive ya Confluence par koi policy delete ya update hui, to Vector DB se purane chunks delete karna zaroori hai — warna bot purani galat policy batata rahega.',
  },
  {
    title: 'Warning: In-Memory Chroma / Local JSON Production Mein Mat Chalao',
    detail:
      'Server restart hote hi data udd sakta hai aur concurrent users par lock lag jata hai. Production mein persistent Vector DB (Qdrant, pgvector, Weaviate, Pinecone) use karein.',
  },
  {
    title: 'Warning: `/chat` API Ke Andar Heavy PDF Parsing Mat Chalao',
    detail:
      'File upload/parsing hamesha background worker (Celery, Temporal, ARQ) mein honi chahiye, warna chat endpoint timeout ho jayega.',
  },
  {
    title: 'Warning: Single LLM Provider Par Depend Mat Raho',
    detail:
      'OpenAI ya Anthropic par rate limit ya outage aane par app band ho sakti hai. LiteLLM ya AI Gateway se ek fallback model zaroor configure karein.',
  },
];

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  const [tab, setTab] = useState<HelpTab>('glossary');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="animate-fade-in flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-hairline bg-card">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-4 w-4 text-accent" />
            <div>
              <h3 className="text-sm font-semibold text-primary">
                Help, Glossary, Notes & Warnings
              </h3>
              <p className="text-xs text-muted">
                Har term ka aasan matlab, production best-practices, aur common galtiyan.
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

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-hairline bg-subtle px-5 py-2">
          <button
            onClick={() => setTab('glossary')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === 'glossary'
                ? 'border border-hairline bg-card text-accent'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Terms Glossary</span>
          </button>
          <button
            onClick={() => setTab('notes')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === 'notes'
                ? 'border border-hairline bg-card text-accent'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Important Notes</span>
          </button>
          <button
            onClick={() => setTab('warnings')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === 'warnings'
                ? 'border border-hairline bg-card text-accent'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Production Warnings</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'glossary' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {GLOSSARY_ITEMS.map((item) => (
                <div
                  key={item.term}
                  className="rounded-xl border border-hairline bg-canvas p-3.5 space-y-1"
                >
                  <div className="font-mono text-xs font-semibold text-accent">{item.term}</div>
                  <p className="text-xs leading-relaxed text-secondary">{item.meaning}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-3">
              {IMPORTANT_NOTES.map((note) => (
                <div
                  key={note.title}
                  className="rounded-xl border border-hairline bg-canvas p-4 space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{note.title}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-secondary">{note.detail}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'warnings' && (
            <div className="space-y-3">
              {CRITICAL_WARNINGS.map((warn) => (
                <div
                  key={warn.title}
                  className="rounded-xl border border-accent bg-accent-soft p-4 space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{warn.title}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-secondary">{warn.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
