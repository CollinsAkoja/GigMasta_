import { loadReports } from '@/lib/queries';
import { ModerationClient } from './ModerationClient';

export const dynamic = 'force-dynamic';

export default async function ModerationPage() {
  const { items, live } = await loadReports();

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-gm-purpleSoft uppercase tracking-wider">Sec. 3.6 &amp; Sec. 10</p>
          <h1 className="text-2xl font-bold mt-0.5">Moderation &amp; Copyright Reports</h1>
          <p className="text-sm text-gm-muted mt-1">
            Moderators review reported items only with an authorised moderation reason and full audit logging.
          </p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${live ? 'bg-gm-success/20 text-gm-success' : 'bg-gm-orange/20 text-gm-orange'}`}>
          {live ? '● Live Supabase' : 'Demo Data'}
        </span>
      </div>

      <ModerationClient initialReports={items} live={live} />
    </div>
  );
}
