import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, ArrowRight, ArrowDown } from 'lucide-react';
import { InfoTip } from './InfoTip';
import type { Translations } from '../i18n/translations';
import type { BlueprintLayer, ProductionBlueprint } from '../types/rag';

interface AnimatedArchitectureProps {
  blueprint: ProductionBlueprint;
  t: Translations;
  onInspectLayer: (layerId: string) => void;
}

const FLOW_DESCRIPTIONS: Record<string, { io: string; nextHint: string }> = {
  ingestion: {
    io: 'Raw PDFs / Wikis → Clean Markdown',
    nextHint: '01 Parsing ke baad clean text & tables 02 Chunking ko jaate hain.',
  },
  chunking: {
    io: 'Clean Docs → Chunks + ACL Tags',
    nextHint: '02 Chunking ke baad small chunks + metadata 03 Vector DB mein index hote hain.',
  },
  vectordb: {
    io: 'Vectors + BM25 → Hybrid Index',
    nextHint: '03 Index ready hone par user query 04 Retrieval & Reranking par aati hai.',
  },
  retrieval: {
    io: 'Query + ACLs → Top 6 Reranked',
    nextHint: '04 Top 6 verified chunks 05 LLM + Guardrails ko context mein milte hain.',
  },
  generation: {
    io: 'Context → Cited Answer',
    nextHint: '05 Answer stream hone ke saath 06 CI Evals & 07 Tracing quality check karte hain.',
  },
  evaluation: {
    io: 'Golden Q&A → Faithfulness Gate',
    nextHint: '06 CI Evals har prompt/chunk change ko deploy se pehle verify karta hai.',
  },
  observability: {
    io: 'Traces + Feedback → Eval Loop',
    nextHint: '07 Langfuse har request trace karta hai aur Thumbs Down ko Eval mein bhejta hai.',
  },
  infra: {
    io: 'FastAPI + Workers → Production',
    nextHint: '08 Infra sabhi APIs, async workers aur SSO permissions ko scale par chalata hai.',
  },
};

function FlowConnector({ active }: { active: boolean }) {
  return (
    <>
      {/* Desktop horizontal connector */}
      <div className="hidden items-center justify-center lg:flex">
        <div className="relative h-px w-6 overflow-hidden bg-hairline">
          {active && (
            <div className="animate-flow-dot absolute inset-y-0 left-0 w-3 rounded-full bg-accent" />
          )}
        </div>
        <ArrowRight className={`h-3 w-3 -ml-1 ${active ? 'text-accent' : 'text-muted'}`} />
      </div>
      {/* Mobile / Tablet vertical connector */}
      <div className="flex items-center justify-center py-0.5 lg:hidden">
        <ArrowDown className={`h-3.5 w-3.5 ${active ? 'text-accent animate-bounce' : 'text-muted'}`} />
      </div>
    </>
  );
}

function FlowNode({
  layer,
  isActive,
  isPassed,
  onClick,
}: {
  layer: BlueprintLayer;
  isActive: boolean;
  isPassed: boolean;
  onClick: () => void;
}) {
  const meta = FLOW_DESCRIPTIONS[layer.id];

  return (
    <button
      onClick={onClick}
      className={`group relative flex flex-1 flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-300 ${
        isActive
          ? 'border-accent bg-accent-soft ring-1 ring-accent/30'
          : isPassed
            ? 'border-hover bg-card'
            : 'border-hairline bg-card opacity-80 hover:opacity-100 hover:border-hover'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-mono text-[10px] font-semibold ${
            isActive ? 'text-accent' : 'text-muted'
          }`}
        >
          {layer.stepNumber} · {layer.quickRole}
        </span>
        {isActive && (
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
        )}
      </div>

      <div className="mt-1.5 font-mono text-xs font-semibold text-primary">
        {layer.quickPick}
      </div>

      <div className="mt-2 border-t border-hairline pt-2 font-mono text-[10px] text-muted">
        {meta?.io}
      </div>
    </button>
  );
}

export function AnimatedArchitecture({
  blueprint: bp,
  t,
  onInspectLayer,
}: AnimatedArchitectureProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % bp.layers.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [isPlaying, bp.layers.length]);

  const activeLayer = bp.layers[activeIndex] ?? bp.layers[0];
  const activeMeta = FLOW_DESCRIPTIONS[activeLayer.id];

  const offlineLayers = bp.layers.slice(0, 3); // 01 Ingestion, 02 Chunking, 03 Vector DB
  const onlineLayers = bp.layers.slice(3, 5); // 04 Retrieval, 05 LLM Generation
  const opsLayers = bp.layers.slice(5, 8); // 06 Eval, 07 Observability, 08 Infra

  const handleNodeClick = (idx: number, layerId: string) => {
    setIsPlaying(false);
    setActiveIndex(idx);
    onInspectLayer(layerId);
  };

  return (
    <section className="rounded-xl border border-hairline bg-card p-5 space-y-5">
      {/* Header & Playback Controls */}
      <div className="flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-primary">
              {t.flowHeading}
            </h2>
            <span className="rounded border border-hairline bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-accent">
              Live Sequence
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {t.flowSub}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="flex items-center gap-1.5 rounded-lg border border-hairline bg-subtle px-3 py-1.5 text-xs font-medium text-primary transition hover:border-hover"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5 text-accent" /> : <Play className="h-3.5 w-3.5 text-accent" />}
            <span>{isPlaying ? t.pauseFlow : t.playFlow}</span>
          </button>
          <button
            onClick={() => {
              setActiveIndex(0);
              setIsPlaying(true);
            }}
            className="flex items-center gap-1 rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-xs text-secondary transition hover:border-hover hover:text-primary"
            title="Restart flow"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live Narration Strip */}
      <div className="flex flex-col gap-1 rounded-lg border border-accent bg-accent-soft px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono font-semibold text-accent">
            [{activeLayer.stepNumber} {activeLayer.title}]
          </span>
          <span className="text-primary">{activeMeta?.nextHint}</span>
        </div>
        <span className="font-mono text-[11px] text-muted shrink-0">
          Using: <strong className="text-primary">{activeLayer.quickPick}</strong>
        </span>
      </div>

      {/* Track 1: Offline Data Ingestion Pipeline */}
      <div className="space-y-2">
        <div className="flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
          <span>{t.offlineTrack}</span>
          <InfoTip text="Yeh background mein chalta hai: files ko parse aur index karta hai taaki search ready rahe." />
        </div>
        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {offlineLayers.map((layer, i) => (
            <div key={layer.id} className="contents">
              <FlowNode
                layer={layer}
                isActive={activeIndex === i}
                isPassed={activeIndex > i}
                onClick={() => handleNodeClick(i, layer.id)}
              />
              {i < offlineLayers.length - 1 && (
                <FlowConnector active={activeIndex === i || activeIndex === i + 1} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bridge Arrow */}
      <div className="flex items-center justify-center gap-2 text-muted">
        <ArrowDown className={`h-3.5 w-3.5 ${activeIndex === 3 ? 'text-accent animate-bounce' : ''}`} />
        <span className="font-mono text-[10px]">
          User Query enters Online Retrieval & Generation
        </span>
      </div>

      {/* Track 2: Online Query Pipeline */}
      <div className="space-y-2">
        <div className="flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
          <span>{t.onlineTrack}</span>
          <InfoTip text="Jab user sawaal poochta hai tab yeh real-time mein chalta hai (<2 sec mein jawab deta hai)." />
        </div>
        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {onlineLayers.map((layer, i) => {
            const globalIdx = 3 + i;
            return (
              <div key={layer.id} className="contents">
                <FlowNode
                  layer={layer}
                  isActive={activeIndex === globalIdx}
                  isPassed={activeIndex > globalIdx}
                  onClick={() => handleNodeClick(globalIdx, layer.id)}
                />
                {i < onlineLayers.length - 1 && (
                  <FlowConnector active={activeIndex === globalIdx || activeIndex === globalIdx + 1} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Track 3: Continuous Eval, Observability & Infra */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center font-mono text-[10px] uppercase tracking-wider text-muted">
          <span>{t.opsTrack}</span>
          <InfoTip text="Hallucination rokne, har query ka cost/trace track karne, aur app ko scale par host karne ka layer." />
        </div>
        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {opsLayers.map((layer, i) => {
            const globalIdx = 5 + i;
            return (
              <div key={layer.id} className="contents">
                <FlowNode
                  layer={layer}
                  isActive={activeIndex === globalIdx}
                  isPassed={activeIndex > globalIdx}
                  onClick={() => handleNodeClick(globalIdx, layer.id)}
                />
                {i < opsLayers.length - 1 && (
                  <FlowConnector active={activeIndex === globalIdx || activeIndex === globalIdx + 1} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
