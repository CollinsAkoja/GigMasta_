'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BadgeCheck,
  CalendarClock,
  Globe,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  ScrollText,
  Wallet,
} from 'lucide-react';
import { SignalGLogo } from './SignalGLogo';
import { isSupabaseConfigured } from '@/lib/supabase';

const NAV = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/verifications', label: 'Verifications', icon: BadgeCheck },
  { href: '/gigs', label: 'Gigs & Bookings', icon: CalendarClock },
  { href: '/moderation', label: 'Moderation', icon: ShieldAlert },
  { href: '/payments', label: 'Payments & Ledger', icon: Wallet },
  { href: '/coordinators', label: 'State Coordinators', icon: Globe },
  { href: '/audit', label: 'Audit Logs', icon: ScrollText },
];

export function Sidebar({
  staffEmail,
  staffRole,
  onSignOut,
}: {
  staffEmail?: string | null;
  staffRole?: string | null;
  onSignOut?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-gm-border bg-[#0D0C12] flex flex-col min-h-screen p-4">
      <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-gm-border">
        <SignalGLogo size={32} />
        <div>
          <div className="text-sm font-extrabold tracking-wider text-gm-text">
            GIGM<span className="text-gm-orange">A</span>STA
          </div>
          <div className="text-xs text-gm-muted">Admin · Abuja HQ</div>
        </div>
      </div>

      <nav className="mt-5 space-y-1 flex-1" aria-label="Admin navigation">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? 'bg-gm-purple/20 text-gm-onPrimary border border-gm-purple/50'
                  : 'text-gm-muted hover:text-gm-text hover:bg-gm-charcoal border border-transparent'
              }`}
            >
              <Icon size={17} className={active ? 'text-gm-purpleSoft' : 'text-gm-muted'} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="rounded-xl p-3 bg-gm-charcoal border border-gm-border text-xs space-y-2">
        <div className={`font-semibold ${isSupabaseConfigured ? 'text-gm-success' : 'text-gm-orange'}`}>
          {isSupabaseConfigured ? '● Live Supabase' : 'Demo Mode'}
        </div>
        {staffEmail && (
          <div className="space-y-0.5">
            <div className="text-gm-text font-medium truncate">{staffEmail}</div>
            <div className="text-gm-muted capitalize">{staffRole?.replace('_', ' ')}</div>
          </div>
        )}
        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="w-full py-1.5 rounded-lg bg-gm-surface border border-gm-border text-gm-text font-semibold flex items-center justify-center gap-1.5 hover:opacity-90"
          >
            <LogOut size={12} /> Sign Out
          </button>
        )}
      </div>
    </aside>
  );
}
