'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { apiFetch } from '@/lib/api';
import TopBar from '@/components/TopBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

type Contact = {
  id: number;
  name: string;
  email: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch<Contact[]>('/api/contacts')
      .then((data) => {
        if (mounted) setContacts(data);
      })
      .catch((e) => {
        if (mounted) setError(e instanceof Error ? e.message : 'Failed to load contacts');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const created = await apiFetch<Contact>('/api/contacts', {
        method: 'POST',
        body: JSON.stringify({ name, email }),
      });

      setContacts((prev) => [created, ...prev]);
      setName('');
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add contact');
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: number) {
    setError(null);
    setLoading(true);

    try {
      await apiFetch<void>(`/api/contacts/${id}`, { method: 'DELETE' });
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete contact');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <TopBar title="Contacts" subtitle="Manage your saved recipients" />

      <div className="px-6 py-6 max-w-6xl space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-1 h-fit">
            <div className="flex items-center justify-between">
              <div className="font-semibold">Add contact</div>
              <Badge variant="secondary">{contacts.length}</Badge>
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              Save recipients for quick selection in Compose.
            </div>

            <form onSubmit={onAdd} className="space-y-4 mt-5">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Client name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input
                  id="contact-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@example.com"
                />
              </div>

              {error ? <div className="text-sm text-destructive">{error}</div> : null}

              <Button type="submit" disabled={loading || !name || !email} className="w-full">
                {loading ? 'Saving...' : 'Add contact'}
              </Button>
            </form>
          </Card>

          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">Saved contacts</div>
                <div className="text-sm text-muted-foreground">
                  Search, review, and delete recipients.
                </div>
              </div>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="max-w-xs"
              />
            </div>

            <div className="mt-4 rounded-lg border bg-background">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="w-0 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && contacts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-muted-foreground">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : null}

                  {contacts
                    .filter((c) => {
                      const q = query.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
                      );
                    })
                    .map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell className="text-muted-foreground">{c.email}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={loading}
                            onClick={() => onDelete(c.id)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}

                  {!loading && contacts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-muted-foreground">
                        No contacts yet.
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}


