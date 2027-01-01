'use client';

import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  holdMs?: number;
  label?: string;
}

export function HoldToConfirmButton({
  onConfirm,
  holdMs = 1100,
  label = 'Hold to delete',
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);

  const cancel = () => {
    setHolding(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => cancel(), []);

  const start = () => {
    cancel();
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      timerRef.current = null;
      onConfirm();
    }, holdMs);
  };

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      className="relative inline-flex items-center gap-1 overflow-hidden rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-2.5 py-1.5 text-[11px] font-medium text-rose-700 select-none touch-none cursor-pointer transition hover:border-rose-300"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-rose-600/20"
        style={{
          width: holding ? '100%' : '0%',
          transition: holding ? `width ${holdMs}ms linear` : 'width 180ms ease-out',
        }}
      />
      <Trash2 className="relative z-10 h-3.5 w-3.5" />
      <span className="relative z-10">{holding ? 'Keep holding...' : 'Hold'}</span>
    </button>
  );
}
