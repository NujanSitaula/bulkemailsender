'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { apiFetch } from '@/lib/api';
import TopBar from '@/components/TopBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';

type Contact = {
  id: number;
  name: string;
  email: string;
};

function parseEmails(raw: string): string[] {
  const tokens = raw
    .split(/[,;\n\r]+/g)
    .map((t) => t.trim())
    .filter(Boolean);

  const deduped = Array.from(new Set(tokens));

  return deduped.filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

export default function ComposePage() {
  const router = useRouter();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContactIds, setSelectedContactIds] = useState<number[]>([]);

  const [subject, setSubject] = useState('');
  const [emailsText, setEmailsText] = useState('');

  const [loadingContacts, setLoadingContacts] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoadingContacts(true);
    apiFetch<Contact[]>('/api/contacts')
      .then((data) => {
        if (!mounted) return;
        setContacts(data);
      })
      .catch((e) => {
        if (mounted) setError(e instanceof Error ? e.message : 'Failed to load contacts');
      })
      .finally(() => {
        if (mounted) setLoadingContacts(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const editor = useEditor({
    // Next.js App Router can still SSR the shell; Tiptap requires this to avoid hydration mismatches.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        bulletList: { keepMarks: true },
        orderedList: { keepMarks: true },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: 'Write your email...',
      }),
    ],
    content: '',
  });

  const parsedEmails = useMemo(() => parseEmails(emailsText), [emailsText]);

  async function onCreateBatch() {
    setError(null);
    if (!editor) return;

    const bodyHtml = editor.getHTML();
    const emails = parsedEmails;
    const contactIds = selectedContactIds;

    if (subject.trim() === '') {
      setError('Subject is required.');
      return;
    }

    if (emails.length === 0 && contactIds.length === 0) {
      setError('Add recipients (paste emails or select contacts).');
      return;
    }

    setCreating(true);
    try {
      const payload = {
        subject,
        bodyHtml,
        recipients: {
          emails,
          contactIds,
        },
      };

      const result = await apiFetch<{ id: number; status: string; recipients: number }>(
        '/api/batches',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      router.push(`/batches/${result.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create batch');
    } finally {
      setCreating(false);
    }
  }

  function toggleContact(id: number) {
    setSelectedContactIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return [...prev, id];
    });
  }

  const canUseEditor = editor ? !editor.isDestroyed : false;

  return (
    <div className="min-h-screen">
      <TopBar title="Compose" subtitle="Write an email and select recipients" />

      <div className="px-6 py-6 max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. New proposal for next month"
              />
            </div>

            <div className="rounded-xl border bg-background">
              <div className="flex flex-wrap items-center gap-2 p-3 border-b">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canUseEditor}
                  onClick={() => editor?.chain().focus().toggleBold().run()}
                >
                  Bold
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canUseEditor}
                  onClick={() => editor?.chain().focus().toggleItalic().run()}
                >
                  Italic
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canUseEditor}
                  onClick={() => editor?.chain().focus().toggleUnderline().run()}
                >
                  Underline
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canUseEditor}
                  onClick={() => editor?.chain().focus().toggleBulletList().run()}
                >
                  Bullets
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canUseEditor}
                  onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                >
                  Numbered
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canUseEditor}
                  onClick={() => {
                    const href = window.prompt('Enter link URL');
                    if (!href) return;
                    editor?.chain().focus().setLink({ href }).run();
                  }}
                >
                  Link
                </Button>
              </div>

              <div className="p-4">
                <div className="min-h-[320px] rounded-lg border bg-muted/10 p-3">
                  <EditorContent editor={editor} className="tiptap" />
                </div>
              </div>
            </div>

            {error ? <div className="text-sm text-destructive">{error}</div> : null}

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={creating}
                onClick={() => router.push('/contacts')}
              >
                Manage contacts
              </Button>
              <Button type="button" disabled={creating} onClick={onCreateBatch}>
                {creating ? 'Creating...' : 'Create batch'}
              </Button>
            </div>
          </Card>

          <Card className="p-5 lg:col-span-1 space-y-4 h-fit">
            <div>
              <div className="font-semibold">Recipients</div>
              <div className="text-sm text-muted-foreground">
                Paste emails or pick from saved contacts.
              </div>
            </div>

            <Tabs defaultValue="emails">
              <TabsList className="w-full">
                <TabsTrigger value="emails" className="flex-1">
                  Paste
                </TabsTrigger>
                <TabsTrigger value="contacts" className="flex-1">
                  Contacts
                </TabsTrigger>
              </TabsList>

              <TabsContent value="emails" className="mt-4 space-y-2">
                <Label htmlFor="emails">TO</Label>
                <Textarea
                  id="emails"
                  value={emailsText}
                  onChange={(e) => setEmailsText(e.target.value)}
                  placeholder="Comma/newline-separated emails"
                  className="min-h-[140px]"
                />
                <div className="text-xs text-muted-foreground">
                  Parsed: <span className="font-medium">{parsedEmails.length}</span>
                </div>
              </TabsContent>

              <TabsContent value="contacts" className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Select contacts</Label>
                  {loadingContacts ? <div className="text-xs">Loading...</div> : null}
                </div>

                <div className="space-y-2">
                  {contacts.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-3 rounded-lg border bg-background p-2 cursor-pointer hover:bg-muted/30"
                    >
                      <Checkbox
                        checked={selectedContactIds.includes(c.id)}
                        onCheckedChange={() => toggleContact(c.id)}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{c.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{c.email}</div>
                      </div>
                    </label>
                  ))}

                  {contacts.length === 0 && !loadingContacts ? (
                    <div className="text-sm text-muted-foreground">No contacts saved yet.</div>
                  ) : null}
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}


