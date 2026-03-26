'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

import { Users, Send, Layers, LayoutDashboard, LogOut } from 'lucide-react';

const TOKEN_KEY = 'bulkmail_token';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/compose', label: 'Compose', icon: Send },
  { href: '/batches', label: 'Batches', icon: Layers },
  { href: '/contacts', label: 'Contacts', icon: Users },
];

export default function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    window.localStorage.removeItem(TOKEN_KEY);
    router.replace('/login');
  }

  return (
    <aside className="hidden md:flex md:w-72 md:flex-col border-r bg-sidebar">
      <div className="h-16 px-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-xl bg-primary text-primary-foreground grid place-items-center font-semibold">
            B
          </div>
          <div className="leading-tight">
            <div className="font-semibold">BulkMail</div>
            <div className="text-xs text-muted-foreground">Bulk sender</div>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 pb-3">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
                )}
              >
                <Icon className="size-4" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="p-3 border-t">
        <Button variant="outline" className="w-full justify-start gap-2" onClick={logout}>
          <LogOut className="size-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}

