import { loadAuditLogs } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AuditPage() {
  const { items: logs, live } = await loadAuditLogs();

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-gm-purpleSoft uppercase tracking-wider">FR-022 · Compliance</p>
          <h1 className="text-2xl font-bold mt-0.5">System Audit Logs</h1>
          <p className="text-sm text-gm-muted mt-1">
            Every privileged administrative, moderation, and state-coordinator action is permanently recorded.
          </p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${live ? 'bg-gm-success/20 text-gm-success' : 'bg-gm-orange/20 text-gm-orange'}`}>
          {live ? '● Live Supabase' : 'Demo Data'}
        </span>
      </div>

      <div className="space-y-2.5">
        {logs.map((log) => (
          <div
            key={log.id}
            className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-gm-muted">{log.id}</span>
                <span className="text-sm font-semibold text-gm-text">{log.action}</span>
              </div>
              <p className="text-xs text-gm-muted mt-0.5">
                {log.actor} ({log.role}) → <span className="text-gm-purpleSoft">{log.target}</span>
              </p>
            </div>
            <span className="text-xs text-gm-muted shrink-0">{log.timestamp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
