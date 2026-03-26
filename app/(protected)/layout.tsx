import AppShell from '@/components/AppShell';
import RequireAuth from '@/components/RequireAuth';
import type { ReactNode } from 'react';

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}

