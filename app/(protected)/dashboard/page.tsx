'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import { apiFetch } from '@/lib/api';
import TopBar from '@/components/TopBar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type Batch = {
  id: number;
  subject_plain: string | null;
  status: string;
  created_at: string;
};

export default function DashboardPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch<Batch[]>('/api/batches')
      .then((data) => {
        if (!mounted) return;
        setBatches(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = batches.length;
    const queued = batches.filter((b) => b.status === 'queued').length;
    const sending = batches.filter((b) => b.status === 'sending').length;
    const completed = batches.filter((b) => b.status === 'completed').length;
    const failed = batches.filter((b) => b.status === 'failed').length;
    return { total, queued, sending, completed, failed };
  }, [batches]);

  return (
    <div className="min-h-screen">
      <TopBar
        title="Dashboard"
        subtitle="Overview of recent sending activity"
        actions={
          <Button asChild>
            <Link href="/compose">New batch</Link>
          </Button>
        }
      />

      <div className="px-6 py-6 space-y-6 max-w-6xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Total batches</div>
            <div className="text-2xl font-semibold mt-1">{stats.total}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Queued</div>
            <div className="text-2xl font-semibold mt-1">{stats.queued}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Sending</div>
            <div className="text-2xl font-semibold mt-1">{stats.sending}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Completed</div>
            <div className="text-2xl font-semibold mt-1">{stats.completed}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Failed</div>
            <div className="text-2xl font-semibold mt-1">{stats.failed}</div>
          </Card>
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold">Recent batches</div>
              <div className="text-sm text-muted-foreground">
                Quick access to your latest sends
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link href="/batches">View all</Link>
            </Button>
          </div>

          <div className="mt-4 space-y-2">
            {loading && batches.length === 0 ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : null}

            {batches.slice(0, 5).map((b) => (
              <Link
                key={b.id}
                href={`/batches/${b.id}`}
                className="block rounded-lg border bg-background p-3 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {b.subject_plain ?? '(no subject)'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      #{b.id} • {new Date(b.created_at).toLocaleString()}
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {b.status}
                  </Badge>
                </div>
              </Link>
            ))}

            {!loading && batches.length === 0 ? (
              <div className="text-sm text-muted-foreground">No batches yet.</div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}

