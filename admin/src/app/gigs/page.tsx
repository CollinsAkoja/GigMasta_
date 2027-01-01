import { formatNaira } from '@/data/mock';
import { loadAdminGigs } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function GigsPage() {
  const { items: gigs, live } = await loadAdminGigs();

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-gm-purpleSoft uppercase tracking-wider">FR-006 · FR-009 · FR-010</p>
          <h1 className="text-2xl font-bold mt-0.5">Gigs &amp; Bookings Oversight</h1>
          <p className="text-sm text-gm-muted mt-1">
            Verify event entrance pins, open positions, disputes, and 10% platform commission calculations.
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
              <th className="p-3.5">Ref</th>
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Organiser</th>
              <th className="p-3.5">Area / Date</th>
              <th className="p-3.5">Budget</th>
              <th className="p-3.5">Est. Fee (10%)</th>
              <th className="p-3.5">Pin</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gm-border">
            {gigs.map((g) => (
              <tr key={g.id}>
                <td className="p-3.5 font-mono text-gm-muted whitespace-nowrap">{g.id}</td>
                <td className="p-3.5 font-semibold text-gm-text">{g.title}</td>
                <td className="p-3.5 text-gm-muted whitespace-nowrap">{g.organiser}</td>
                <td className="p-3.5 text-gm-muted whitespace-nowrap">
                  {g.area} · {g.date}
                </td>
                <td className="p-3.5 tabular-nums whitespace-nowrap">{formatNaira(g.budget)}</td>
                <td className="p-3.5 tabular-nums text-gm-orange whitespace-nowrap">{formatNaira(g.budget * 0.1)}</td>
                <td className="p-3.5 whitespace-nowrap">
                  <span className={g.pinConfirmed ? 'text-gm-success' : 'text-red-300'}>
                    {g.pinConfirmed ? '✓ Confirmed' : 'Missing'}
                  </span>
                </td>
                <td className="p-3.5 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      g.status === 'Confirmed'
                        ? 'bg-gm-success/20 text-gm-success'
                        : g.status === 'Disputed'
                          ? 'bg-gm-danger/20 text-red-300'
                          : 'bg-gm-purple/20 text-gm-purpleSoft'
                    }`}
                  >
                    {g.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
