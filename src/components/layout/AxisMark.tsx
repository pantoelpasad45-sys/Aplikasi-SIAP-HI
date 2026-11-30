import React from 'react';
import { cn } from '@/lib/utils';

interface AxisMarkProps {
  className?: string;
  leftLabel?: string;
  rightLabel?: string;
  centerLabel?: string;
}

/**
 * Poros bipartit: dua pihak bertemu pada satu simpul kesepakatan.
 * Dipakai sebagai penanda visual khas tema hubungan industrial.
 */
export const AxisMark: React.FC<AxisMarkProps> = ({
  className,
  leftLabel = 'Pekerja',
  rightLabel = 'Pengusaha',
  centerLabel = 'Kesepakatan',
}) => (
  <div className={cn('flex w-full items-center gap-3', className)} aria-hidden="true">
    <div className="flex shrink-0 items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-primary" />
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {leftLabel}
      </span>
    </div>
    <span className="h-px flex-1 bg-border" />
    <div className="flex shrink-0 items-center gap-2">
      <span className="h-2.5 w-2.5 rotate-45 bg-accent" />
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">{centerLabel}</span>
    </div>
    <span className="h-px flex-1 bg-border" />
    <div className="flex shrink-0 items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {rightLabel}
      </span>
      <span className="h-2 w-2 rounded-full bg-primary" />
    </div>
  </div>
);
