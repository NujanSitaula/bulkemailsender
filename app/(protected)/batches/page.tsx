'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import { apiFetch } from '@/lib/api';
import TopBar from '@/components/TopBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Batch = {
  id: number;
  subject_plain: string | null;
  status: string;
  created_at: string;
};

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return batches;
    return batches.filter((b) => (b.subject_plain ?? '').toLowerCase().includes(q));
  }, [batches, query]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch<Batch[]>('/api/batches')
      .then((data) => {
        if (!mounted) return;
        setBatches(data);
      })
      .catch((e) => {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : 'Failed to load batches');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      <TopBar
        title="Batches"
        subtitle="Monitor queued sending and delivery results"
        actions={
          <Button asChild>
            <Link href="/compose">New batch</Link>
          </Button>
        }
      />

      <div className="px-6 py-6 max-w-6xl space-y-6">
        {error ? <div className="text-sm text-destructive">{error}</div> : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Total</div>
            <div className="text-2xl font-semibold mt-1">{batches.length}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Queued</div>
            <div className="text-2xl font-semibold mt-1">
              {batches.filter((b) => b.status === 'queued').length}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Sending</div>
            <div className="text-2xl font-semibold mt-1">
              {batches.filter((b) => b.status === 'sending').length}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-muted-foreground">Failed</div>
            <div className="text-2xl font-semibold mt-1">
              {batches.filter((b) => b.status === 'failed').length}
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold">All batches</div>
              <div className="text-sm text-muted-foreground">Click a batch to view progress.</div>
            </div>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject..."
              className="max-w-xs"
            />
          </div>

          <div className="mt-4 rounded-lg border bg-background">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && batches.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : null}

                {filtered.map((b) => (
                    <TableRow key={b.id} className="cursor-pointer">
                      <TableCell className="text-muted-foreground">#{b.id}</TableCell>
                      <TableCell className="font-medium">
                        <Link href={`/batches/${b.id}`} className="hover:underline underline-offset-4">
                          {b.subject_plain ?? '(no subject)'}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{b.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {new Date(b.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}

                {!loading && batches.length === 0 && !error ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      No batches yet.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}


