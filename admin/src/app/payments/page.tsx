import { formatNaira } from '@/data/mock';
import { loadLedger } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function PaymentsPage() {
  const { items: ledger, live } = await loadLedger();

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-gm-orange uppercase tracking-wider">FR-017 · FR-018 · Append-Only</p>
          <h1 className="text-2xl font-bold mt-0.5">Payments &amp; Revenue Ledger</h1>
          <p className="text-sm text-gm-muted mt-1">
            Financial records cannot be edited or deleted. Corrections require auditable reversal or adjustment entries.
          </p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${live ? 'bg-gm-success/20 text-gm-success' : 'bg-gm-orange/20 text-gm-orange'}`}>
          {live ? '● Live Supabase' : 'Demo Data'}
        </span>
      </div>

      <div className="rounded-2xl bg-gm-charcoal border border-gm-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-gm-muted border-b border-gm-border bg-gm-surface/60">
            <tr>
              <th className="p-3.5">Reference</th>
              <th className="p-3.5">Purpose</th>
              <th className="p-3.5">Item / Event</th>
              <th className="p-3.5">Gross</th>
              <th className="p-3.5">Commission</th>
              <th className="p-3.5">Net Artist</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gm-border">
            {ledger.map((tx) => (
              <tr key={tx.ref}>
                <td className="p-3.5 font-mono text-gm-muted">{tx.ref}</td>
                <td className="p-3.5">{tx.purpose}</td>
                <td className="p-3.5 font-medium text-gm-text">{tx.party}</td>
                <td className="p-3.5 tabular-nums">{formatNaira(tx.gross)}</td>
                <td className="p-3.5 tabular-nums text-gm-orange">{formatNaira(tx.commission)}</td>
                <td className="p-3.5 tabular-nums text-gm-success font-semibold">{formatNaira(tx.net)}</td>
                <td className="p-3.5">{tx.status}</td>
                <td className="p-3.5 text-gm-muted">{tx.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
