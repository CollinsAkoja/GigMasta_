'use client';

import { useState } from 'react';
import { ModerationReport } from '@/data/mock';
import { updateModerationReport } from '@/lib/mutations';

export function ModerationClient({
  initialReports,
  live,
}: {
  initialReports: ModerationReport[];
  live: boolean;
}) {
  const [reports, setReports] = useState<ModerationReport[]>(initialReports);
  const [notice, setNotice] = useState<string>('');

  const handleAction = async (r: ModerationReport, status: 'Escalated' | 'Resolved') => {
    setReports((prev) => prev.map((row) => (row.id === r.id ? { ...row, status } : row)));
    try {
      await updateModerationReport({ reportId: r.id, targetLabel: r.target, status });
      setNotice(
        `Report ${r.id} marked ${status}${live ? ' and appended to audit_logs.' : ' (Demo mode).'}`
      );
    } catch (err: any) {
      setNotice(err?.message ?? 'Saved locally — sign in as Staff to persist to Supabase.');
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-gm-purple/20 border border-gm-purple/40 text-gm-purpleSoft">
          {notice}
        </div>
      )}

      {reports.map((r) => (
        <div
          key={r.id}
          className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono text-gm-muted">{r.id}</span>
              <span className="font-bold text-gm-text">{r.type}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  r.severity === 'High'
                    ? 'bg-gm-danger/20 text-red-300'
                    : 'bg-gm-orange/20 text-gm-orange'
                }`}
              >
                {r.severity}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gm-surface text-gm-muted">
                {r.status}
              </span>
            </div>
            <p className="text-sm text-gm-text/90 mt-1">{r.target}</p>
            <p className="text-xs text-gm-muted mt-0.5">
              Reported by {r.reporter} · {r.createdAt}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={r.status === 'Resolved' || r.status === 'Escalated'}
              onClick={() => handleAction(r, 'Escalated')}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-gm-surface border border-gm-border hover:border-gm-orange disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {r.status === 'Escalated' ? 'Escalated' : 'Escalate'}
            </button>
            <button
              type="button"
              disabled={r.status === 'Resolved'}
              onClick={() => handleAction(r, 'Resolved')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gm-purple text-gm-onPrimary hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {r.status === 'Resolved' ? 'Resolved ✓' : 'Resolve'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
