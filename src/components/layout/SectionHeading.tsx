import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title?: string;
  titleNode?: React.ReactNode;
  description?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  titleNode,
  description,
  align = 'left',
  action,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
      align === 'center' && 'md:flex-col md:items-center',
      className,
    )}
  >
    <div className={cn('max-w-2xl space-y-2', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <div className={cn('flex items-center gap-2', align === 'center' && 'justify-center')}>
          <span className="h-px w-6 bg-accent" aria-hidden="true" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </span>
        </div>
      )}
      <h2 className="font-display text-2xl font-bold text-foreground text-balance sm:text-3xl">
        {titleNode ?? title}
      </h2>
      {description && <p className="text-sm text-muted-foreground text-pretty">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
