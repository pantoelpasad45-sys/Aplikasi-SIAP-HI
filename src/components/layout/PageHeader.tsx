import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow?: string;
  eyebrowIcon?: React.ReactNode;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * Template header halaman: eyebrow monospace, judul serif, deskripsi,
 * dan slot aksi. Dipakai konsisten di seluruh halaman layanan.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  actions,
  align = 'left',
  className,
}) => {
  const centered = align === 'center';

  return (
    <header className={cn('page-header pattern-corner px-5 py-6 sm:px-7 sm:py-7', className)}>
      <div
        className={cn(
          'relative z-10 flex flex-col gap-4',
          centered
            ? 'items-center text-center'
            : 'md:flex-row md:items-end md:justify-between'
        )}
      >
        <div className={cn('min-w-0 space-y-2', centered && 'max-w-3xl')}>
          {eyebrow && (
            <div className="page-eyebrow">
              {eyebrowIcon}
              <span>{eyebrow}</span>
            </div>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground text-balance">
            {title}
          </h1>
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed text-pretty">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
        )}
      </div>
    </header>
  );
};
