import type { ReactNode } from 'react';

import SidebarNav from '@/components/SidebarNav';

export default function AppShell({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen flex bg-muted/30 text-foreground">
      <SidebarNav />
      <div className="flex-1 flex flex-col">
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

