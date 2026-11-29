import { useMemo, useState } from 'react';
import { X, Copy, Check, Download, Terminal } from 'lucide-react';
import { generateStarterKit } from '../engine/starterKit';
import type { UserRequirements } from '../types/rag';

interface StarterKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirements: UserRequirements;
}

export function StarterKitModal({ isOpen, onClose, requirements }: StarterKitModalProps) {
  const files = useMemo(() => generateStarterKit(requirements), [requirements]);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const activeFile = files[activeFileIdx] ?? files[0];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="animate-fade-in flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-hairline bg-card">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-4 w-4 text-accent" />
            <div>
              <h3 className="text-sm font-semibold text-primary">
                Production Starter Kit (Tailored Code)
              </h3>
              <p className="text-xs text-muted">
                Ready-to-run boilerplate generated live from your selected constraints.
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

        {/* File Tabs */}
        <div className="shrink-0 border-b border-hairline bg-subtle px-5 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {files.map((f, idx) => (
              <button
                key={f.filename}
                onClick={() => setActiveFileIdx(idx)}
                className={`shrink-0 rounded-md px-2.5 py-1 font-mono text-xs transition ${
                  idx === activeFileIdx
                    ? 'border border-hairline bg-card font-semibold text-accent'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {f.filename}
              </button>
            ))}
          </div>
        </div>

        {/* File Description, Actions & Code */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-secondary">{activeFile.description}</p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 rounded-md border border-hairline bg-card px-2.5 py-1 text-xs font-medium text-secondary hover:text-primary"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-white hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-hairline bg-canvas p-4 font-mono text-xs leading-relaxed text-primary">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
