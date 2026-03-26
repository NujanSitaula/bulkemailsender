'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { apiFetch } from '@/lib/api';
import TopBar from '@/components/TopBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

type Batch = {
  id: number;
  subject_plain: string | null;
  status: string;
  created_at: string;
  progress: {
    total: number;
    sent: number;
    sending: number;
    failed: number;
    opened: number;
    unsubscribed: number;
  };
};

export default function BatchDetailPage({
}: Readonly<Record<string, never>>) {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const batchIdParam = params?.id ?? '';
  const batchId = Number(batchIdParam);
  const isValidBatchId = /^\d+$/.test(batchIdParam);

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  type RecipientLog = {
    id: number;
    email: string;
    send_status: string | null;
    send_error: string | null;
    unsubscribed_at: string | null;
    opened_at: string | null;
    created_at: string;
  };

  const [recipientTab, setRecipientTab] = useState<'failed' | 'sent'>('failed');
  const [recipientsLoading, setRecipientsLoading] = useState(false);
  const [recipientLogs, setRecipientLogs] = useState<RecipientLog[]>([]);

  async function fetchRecipientLogs(nextStatus: 'failed' | 'sent') {
    if (!isValidBatchId) return;
    setRecipientsLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{
        batch_id: number;
        status: string;
        items: RecipientLog[];
      }>(`/api/batches/${batchIdParam}/recipients?status=${nextStatus}`);

      setRecipientLogs(data.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load recipient logs');
    } finally {
      setRecipientsLoading(false);
    }
  }

  async function onRetry() {
    if (!batch || batch.status !== 'failed') return;
    if (!isValidBatchId) return;

    setRetrying(true);
    setError(null);
    try {
      await apiFetch(`/api/batches/${batchIdParam}/retry`, { method: 'POST' });
      const updated = await apiFetch<Batch>(`/api/batches/${batchIdParam}`);
      setBatch(updated);
      await fetchRecipientLogs('failed');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to retry batch');
    } finally {
      setRetrying(false);
    }
  }

  useEffect(() => {
    if (!isValidBatchId) return;
    fetchRecipientLogs(recipientTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchIdParam, recipientTab, isValidBatchId]);

  useEffect(() => {
    let mounted = true;
    let timer: ReturnType<typeof setInterval> | null = null;

    async function load() {
      try {
        if (!isValidBatchId) {
          throw new Error('Invalid batch id.');
        }

        const data = await apiFetch<Batch>(`/api/batches/${batchIdParam}`);
        if (!mounted) return;
        setBatch(data);
        setError(null);
      } catch (e) {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : 'Failed to load batch');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    timer = setInterval(load, 5000);

    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
    };
  }, [batchIdParam, isValidBatchId]);

  return (
    <div className="min-h-screen">
      <TopBar
        title={`Batch #${batchId}`}
        subtitle={batch?.subject_plain ?? '(no subject)'}
        actions={
          <div className="flex items-center gap-2">
            {batch?.status ? <Badge variant="secondary">{batch.status}</Badge> : null}
            {batch?.status === 'failed' ? (
              <Button variant="default" onClick={onRetry} disabled={retrying}>
                {retrying ? 'Retrying...' : 'Retry failed'}
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => router.push('/batches')}>
              Back
            </Button>
          </div>
        }
      />

      <div className="px-6 py-6 max-w-6xl space-y-6">
        {error ? <div className="text-sm text-destructive">{error}</div> : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Card className="p-4 lg:col-span-1">
            <div className="text-xs text-muted-foreground">Total</div>
            <div className="text-2xl font-semibold mt-1">{batch?.progress.total ?? '—'}</div>
          </Card>
          <Card className="p-4 lg:col-span-1">
            <div className="text-xs text-muted-foreground">Sending</div>
            <div className="text-2xl font-semibold mt-1">{batch?.progress.sending ?? '—'}</div>
          </Card>
          <Card className="p-4 lg:col-span-1">
            <div className="text-xs text-muted-foreground">Sent</div>
            <div className="text-2xl font-semibold mt-1">{batch?.progress.sent ?? '—'}</div>
          </Card>
          <Card className="p-4 lg:col-span-1">
            <div className="text-xs text-muted-foreground">Failed</div>
            <div className="text-2xl font-semibold mt-1">{batch?.progress.failed ?? '—'}</div>
          </Card>
          <Card className="p-4 lg:col-span-1">
            <div className="text-xs text-muted-foreground">Opened</div>
            <div className="text-2xl font-semibold mt-1">{batch?.progress.opened ?? '—'}</div>
          </Card>
          <Card className="p-4 lg:col-span-1">
            <div className="text-xs text-muted-foreground">Unsubscribed</div>
            <div className="text-2xl font-semibold mt-1">
              {batch?.progress.unsubscribed ?? '—'}
            </div>
          </Card>
        </div>

        <Card className="p-5">
          {loading || !batch ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : (
            <div className="text-sm text-muted-foreground">
              Polling every 5s for progress updates.
            </div>
          )}
        </Card>

        <Card className="p-5 space-y-4">
          <div>
            <div className="font-semibold">Message logs</div>
            <div className="text-sm text-muted-foreground">
              Per-recipient send status and failure details.
            </div>
          </div>

          <Tabs value={recipientTab} onValueChange={(v) => setRecipientTab(v as 'failed' | 'sent')}>
            <TabsList>
              <TabsTrigger value="failed">Failed</TabsTrigger>
              <TabsTrigger value="sent">Sent</TabsTrigger>
            </TabsList>

            <TabsContent value="failed" className="mt-4">
              <div className="rounded-lg border bg-background">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Error</TableHead>
                      <TableHead className="text-right">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recipientsLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-muted-foreground">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : null}

                    {recipientLogs.length === 0 && !recipientsLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-muted-foreground">
                          No failed recipients.
                        </TableCell>
                      </TableRow>
                    ) : null}

                    {recipientLogs.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{r.send_status ?? 'failed'}</Badge>
                        </TableCell>
                        <TableCell>
                          <ScrollArea className="h-24 w-full">
                            <div className="text-xs text-muted-foreground whitespace-pre-wrap break-words p-2">
                              {r.send_error ?? '(no error message)'}
                            </div>
                          </ScrollArea>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {new Date(r.created_at).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="sent" className="mt-4">
              <div className="rounded-lg border bg-background">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Opened</TableHead>
                      <TableHead>Unsubscribed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recipientsLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-muted-foreground">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : null}

                    {recipientLogs.length === 0 && !recipientsLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-muted-foreground">
                          No sent recipients yet.
                        </TableCell>
                      </TableRow>
                    ) : null}

                    {recipientLogs.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{r.send_status ?? 'sent'}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {r.opened_at ? new Date(r.opened_at).toLocaleString() : '—'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {r.unsubscribed_at
                            ? new Date(r.unsubscribed_at).toLocaleString()
                            : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}


