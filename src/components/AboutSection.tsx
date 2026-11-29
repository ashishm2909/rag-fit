import { Layers, Github } from 'lucide-react';

export function AboutSection() {
  return (
    <footer className="rounded-xl border border-hairline bg-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-accent" />
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              About RAG Fit
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-secondary">
            RAG Fit is a practical, zero-backend architecture advisor for building real-world,
            production-grade RAG systems. Instead of toy demos, it maps your data types, security
            boundaries, latency SLA, and budget to an exact 0-to-end stack, starter code, and
            launch checklist.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-[10px] text-muted">
            8-Layer Stack
          </span>
          <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-[10px] text-muted">
            100% Offline Engine
          </span>
          <a
            href="https://github.com/ashishm2909/rag-fit"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-[10px] font-medium text-primary transition hover:border-accent hover:text-accent"
          >
            <Github className="h-3 w-3" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
