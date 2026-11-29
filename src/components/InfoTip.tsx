import { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

interface InfoTipProps {
  text: string;
}

export function InfoTip({ text }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    if (rect.left < 120) {
      setAlign('left');
    } else if (window.innerWidth - rect.right < 120) {
      setAlign('right');
    } else {
      setAlign('center');
    }
  }, [open]);

  const posClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <span
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={btnRef}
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
          className={`animate-fade-in absolute bottom-full z-50 mb-2 w-56 max-w-[calc(100vw-2rem)] rounded-lg border border-hairline bg-card px-3 py-2 text-[11px] font-normal normal-case tracking-normal leading-relaxed text-secondary shadow-lg ${posClass}`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
