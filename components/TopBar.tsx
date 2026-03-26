import type { ReactNode } from 'react';

import { Separator } from '@/components/ui/separator';

export default function TopBar({
  title,
  subtitle,
  actions,
}: Readonly<{
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}>) {
  return (
    <div className="sticky top-0 z-10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="h-16 px-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="font-semibold truncate">{title}</div>
          {subtitle ? (
            <div className="text-xs text-muted-foreground truncate">{subtitle}</div>
          ) : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : <div />}
      </div>
      <Separator />
    </div>
  );
}

