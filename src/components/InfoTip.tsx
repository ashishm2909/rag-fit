import { useState } from 'react';
import { Info } from 'lucide-react';

interface InfoTipProps {
  text: string;
}

export function InfoTip({ text }: InfoTipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        aria-label="More info"
        className="ml-1 inline-flex items-center justify-center rounded-full text-muted transition hover:text-accent focus:outline-none"
      >
        <Info className="h-3.5 w-3.5" />
      </button>

      {open && (
        <span
          onClick={(e) => e.stopPropagation()}
          className="animate-fade-in absolute bottom-full left-1/2 z-50 mb-2 w-56 -translate-x-1/2 rounded-lg border border-hairline bg-card px-3 py-2 text-[11px] font-normal normal-case tracking-normal leading-relaxed text-secondary shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
}
