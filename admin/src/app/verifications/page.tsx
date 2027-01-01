import { loadVerifications } from '@/lib/queries';
import { VerificationsClient } from './VerificationsClient';

export const dynamic = 'force-dynamic';

export default async function VerificationsPage() {
  const { items, live } = await loadVerifications();

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-gm-purpleSoft uppercase tracking-wider">FR-021 · Trust &amp; Safety</p>
          <h1 className="text-2xl font-bold mt-0.5">Verification Queue</h1>
          <p className="text-sm text-gm-muted mt-1">
            Each badge explicitly identifies what was verified (Email, Phone, Identity/NIN, Portfolio, or Organiser Business).
          </p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${live ? 'bg-gm-success/20 text-gm-success' : 'bg-gm-orange/20 text-gm-orange'}`}>
          {live ? '● Live Supabase' : 'Demo Data'}
        </span>
      </div>

      <VerificationsClient initialItems={items} live={live} />
    </div>
  );
}
