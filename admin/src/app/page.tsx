import Link from 'next/link';
import {
  ABUJA_COVERAGE,
  KPI_STATS,
  SEED_ADMIN_GIGS,
  SEED_REPORTS,
  SEED_VERIFICATIONS,
  formatNaira,
} from '@/data/mock';

export default function OverviewPage() {
  const maxPros = Math.max(...ABUJA_COVERAGE.map((a) => a.pros));

  return (
    <div className="space-y-6 max-w-6xl">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-gm-orange tracking-wider uppercase">
            Release 1 · Federal Capital Territory
          </p>
          <h1 className="text-2xl font-bold mt-0.5">Operations Overview</h1>
        </div>
        <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gm-purple/20 text-gm-purpleSoft border border-gm-purple/40">
          All 36 States + FCT Schema Ready
        </span>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI_STATS.map((k) => (
          <div key={k.label} className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border">
            <div className="text-xs text-gm-muted">{k.label}</div>
            <div className="text-2xl font-extrabold mt-1 tabular-nums">{k.value}</div>
            <div className="text-xs text-gm-success mt-1">{k.delta}</div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl p-5 bg-gm-charcoal border border-gm-border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Abuja Area Coverage</h2>
            <span className="text-xs text-gm-muted">Registered musicians &amp; open gigs</span>
          </div>
          <div className="space-y-3">
            {ABUJA_COVERAGE.map((row) => (
              <div key={row.area} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-gm-text">{row.area}</span>
                  <span className="text-gm-muted">
                    {row.pros} pros · {row.gigs} open gigs
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gm-surface overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round((row.pros / maxPros) * 100)}%`,
                      background: 'linear-gradient(90deg, #8515F5, #FF9F00)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl p-5 bg-gm-charcoal border border-gm-border space-y-3">
          <h2 className="text-sm font-bold">Action Queues</h2>
          <Link
            href="/verifications"
            className="block p-3.5 rounded-xl bg-gm-surface border border-gm-border hover:border-gm-purple/60 transition"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold">Pending Verifications</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gm-orange text-gm-black">
                {SEED_VERIFICATIONS.length}
              </span>
            </div>
            <p className="text-xs text-gm-muted mt-1">NIN/ID, business &amp; portfolio badges</p>
          </Link>

          <Link
            href="/moderation"
            className="block p-3.5 rounded-xl bg-gm-surface border border-gm-border hover:border-gm-purple/60 transition"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold">Moderation Reports</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gm-danger/20 text-red-300">
                {SEED_REPORTS.length}
              </span>
            </div>
            <p className="text-xs text-gm-muted mt-1">Copyright claims, spam &amp; wrong venue pins</p>
          </Link>

          <Link
            href="/payments"
            className="block p-3.5 rounded-xl bg-gm-surface border border-gm-border hover:border-gm-purple/60 transition"
          >
            <div className="text-sm font-semibold">Payment Ledger</div>
            <p className="text-xs text-gm-muted mt-1">Append-only Paystack booking &amp; store records</p>
          </Link>
        </section>
      </div>

      <section className="rounded-2xl p-5 bg-gm-charcoal border border-gm-border space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Recent Gigs &amp; Pin Status</h2>
          <Link href="/gigs" className="text-xs font-semibold text-gm-purpleSoft hover:underline">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-gm-muted border-b border-gm-border">
              <tr>
                <th className="py-2 pr-4">Gig</th>
                <th className="py-2 pr-4">Area</th>
                <th className="py-2 pr-4">Budget</th>
                <th className="py-2 pr-4">Event Pin</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gm-border">
              {SEED_ADMIN_GIGS.map((g) => (
                <tr key={g.id}>
                  <td className="py-3 pr-4 font-medium text-gm-text">{g.title}</td>
                  <td className="py-3 pr-4 text-gm-muted">{g.area}</td>
                  <td className="py-3 pr-4 tabular-nums">{formatNaira(g.budget)}</td>
                  <td className="py-3 pr-4">
                    <span className={g.pinConfirmed ? 'text-gm-success' : 'text-gm-orange'}>
                      {g.pinConfirmed ? '✓ Confirmed' : 'Unconfirmed'}
                    </span>
                  </td>
                  <td className="py-3">{g.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
