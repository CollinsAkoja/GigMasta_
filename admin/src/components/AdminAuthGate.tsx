'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, LogOut } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { SignalGLogo } from './SignalGLogo';
import { Sidebar } from './Sidebar';

type StaffRole = 'superadmin' | 'admin' | 'moderator' | 'state_coordinator';

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [staffEmail, setStaffEmail] = useState<string | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [nonStaffEmail, setNonStaffEmail] = useState<string | null>(null);
  const [devBypass, setDevBypass] = useState(false);
  const [isLocalhost, setIsLocalhost] = useState(false);

  const checkSession = async () => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }
    setChecking(true);
    try {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user) {
        setStaffEmail(null);
        setStaffRole(null);
        setNonStaffEmail(null);
        return;
      }
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .in('role', ['superadmin', 'admin', 'moderator', 'state_coordinator']);

      const matched = roles?.[0]?.role as StaffRole | undefined;
      if (matched) {
        setStaffEmail(user.email ?? 'Staff');
        setStaffRole(matched);
        setNonStaffEmail(null);
      } else {
        setStaffEmail(null);
        setStaffRole(null);
        setNonStaffEmail(user.email ?? 'Signed-in user');
      }
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    setIsLocalhost(
      typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    );
    checkSession();
    if (!isSupabaseConfigured) return;
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      checkSession();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) throw authErr;
      await checkSession();
    } catch (err: any) {
      setError(err?.message ?? 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setDevBypass(false);
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setStaffEmail(null);
    setStaffRole(null);
    setNonStaffEmail(null);
  };

  if (!isSupabaseConfigured || staffEmail || devBypass) {
    return (
      <div className="flex min-h-screen bg-gm-black text-gm-text">
        <Sidebar
          staffEmail={staffEmail ?? (devBypass ? 'Local Preview' : null)}
          staffRole={staffRole ?? (devBypass ? 'dev_preview' : null)}
          onSignOut={staffEmail || devBypass ? handleSignOut : undefined}
        />
        <main className="flex-1 p-6 lg:p-8 overflow-x-auto">{children}</main>
      </div>
    );
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-gm-black text-gm-text flex items-center justify-center p-6">
        <p className="text-sm text-gm-muted">Verifying staff session…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gm-black text-gm-text flex items-center justify-center p-5">
      <div
        className="w-full max-w-md rounded-3xl bg-gm-charcoal border border-gm-border p-7 space-y-5"
        style={{ boxShadow: '0 18px 42px rgba(133, 21, 245, 0.16)' }}
      >
        <div className="flex items-center gap-3">
          <SignalGLogo size={38} />
          <div>
            <div className="text-lg font-extrabold tracking-wider">
              GIGM<span className="text-gm-orange">A</span>STA
            </div>
            <div className="text-xs text-gm-muted flex items-center gap-1">
              <Lock size={12} /> Staff &amp; Admin Console
            </div>
          </div>
        </div>

        {nonStaffEmail ? (
          <div className="space-y-4">
            <div className="rounded-2xl p-4 bg-gm-danger/15 border border-gm-danger/40 text-xs space-y-1.5">
              <div className="font-bold text-red-300">Access restricted</div>
              <p className="text-gm-text/85 leading-5">
                <strong>{nonStaffEmail}</strong> is signed in, but does not have an{' '}
                <code>superadmin</code>, <code>admin</code>, <code>moderator</code>, or{' '}
                <code>state_coordinator</code> role yet.
              </p>
            </div>
            <div className="rounded-2xl p-3 bg-gm-black border border-gm-border text-xs text-gm-muted leading-5">
              Promote your account once in Supabase SQL Editor:
              <pre className="mt-2 p-2 rounded-lg bg-gm-surface text-gm-text overflow-x-auto text-[11px]">
{`insert into public.user_roles (user_id, role)
select id, 'superadmin' from auth.users
where email = '${nonStaffEmail}'
on conflict do nothing;`}
              </pre>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full py-3 rounded-xl bg-gm-surface border border-gm-border text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <h1 className="text-xl font-bold">Staff Sign In</h1>
              <p className="text-xs text-gm-muted mt-1">
                Only authorised Admins, Moderators &amp; State Coordinators can access this console.
              </p>
            </div>

            {error && (
              <div className="rounded-xl p-3 bg-gm-danger/15 border border-gm-danger/40 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="admin-email" className="text-xs font-medium text-gm-muted">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gigmasta.ng"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-password" className="text-xs font-medium text-gm-muted">
                Password
              </label>
              <div className="flex items-center rounded-xl bg-gm-surface border border-gm-border pr-2.5">
                <input
                  id="admin-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="flex-1 px-3.5 py-2.5 bg-transparent text-sm text-gm-text"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="p-1 text-gm-muted hover:text-gm-text"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gm-orange text-gm-black text-sm font-bold hover:opacity-90 disabled:opacity-60 transition"
            >
              {submitting ? 'Signing in…' : 'Sign In to Admin'}
            </button>

            {isLocalhost && (
              <button
                type="button"
                onClick={() => setDevBypass(true)}
                className="w-full py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs font-semibold text-gm-muted hover:text-gm-text transition"
              >
                Continue Local Preview (localhost only)
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
