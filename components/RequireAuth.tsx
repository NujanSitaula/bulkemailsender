'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

const TOKEN_KEY = 'bulkmail_token';

export default function RequireAuth({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      router.replace('/login');
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        Loading...
      </div>
    );
  }

  return <>{children}</>;
}

