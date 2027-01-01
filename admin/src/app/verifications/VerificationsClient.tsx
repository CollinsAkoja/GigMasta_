'use client';

import { useState } from 'react';
import { VerificationItem } from '@/data/mock';
import { updateVerificationBadge } from '@/lib/mutations';

export function VerificationsClient({
  initialItems,
  live,
}: {
  initialItems: VerificationItem[];
  live: boolean;
}) {
  const [items, setItems] = useState<VerificationItem[]>(initialItems);
  const [notice, setNotice] = useState<string>('');

  const handleAction = async (it: VerificationItem, status: 'Approved' | 'Rejected') => {
    setItems((prev) => prev.map((row) => (row.id === it.id ? { ...row, status } : row)));
    try {
      await updateVerificationBadge({
        profileId: it.id,
        targetName: it.stageName,
        badgeType: it.badgeRequested,
        approved: status === 'Approved',
      });
      setNotice(
        `${it.stageName} marked ${status}${live ? ' and logged to audit_logs.' : ' (Demo mode).'}`
      );
    } catch (err: any) {
      setNotice(err?.message ?? 'Saved locally — sign in as Admin to persist to Supabase.');
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-gm-success/15 border border-gm-success/40 text-gm-success">
          {notice}
        </div>
      )}

      {items.map((it) => (
        <div
          key={it.id}
          className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-gm-text">{it.stageName}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gm-purple/20 text-gm-purpleSoft">
                {it.badgeRequested}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  it.status === 'Approved'
                    ? 'bg-gm-success/20 text-gm-success'
                    : it.status === 'Rejected'
                      ? 'bg-gm-danger/20 text-red-300'
                      : 'bg-gm-orange/20 text-gm-orange'
                }`}
              >
                {it.status}
              </span>
            </div>
            <p className="text-xs text-gm-muted mt-1">
              {it.name} · {it.role} · {it.area} · Submitted {it.submitted}
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={it.status !== 'Pending'}
              onClick={() => handleAction(it, 'Rejected')}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-gm-surface border border-gm-border hover:bg-gm-danger/20 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Reject
            </button>
            <button
              type="button"
              disabled={it.status !== 'Pending'}
              onClick={() => handleAction(it, 'Approved')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gm-orange text-gm-black hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {it.status === 'Approved' ? 'Approved ✓' : 'Approve Badge'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
