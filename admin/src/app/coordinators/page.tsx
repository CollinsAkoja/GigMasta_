import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface StateRow {
  code: string;
  name: string;
  status: 'Active MVP' | 'Planned (R3)';
  coordinator: string;
}

const SEED_STATES: StateRow[] = [
  { code: 'FCT', name: 'Federal Capital Territory (Abuja)', status: 'Active MVP', coordinator: 'Yusuf Bello' },
  { code: 'LA', name: 'Lagos', status: 'Planned (R3)', coordinator: 'Unassigned' },
  { code: 'RI', name: 'Rivers (Port Harcourt)', status: 'Planned (R3)', coordinator: 'Unassigned' },
  { code: 'EN', name: 'Enugu', status: 'Planned (R3)', coordinator: 'Unassigned' },
  { code: 'KD', name: 'Kaduna', status: 'Planned (R3)', coordinator: 'Unassigned' },
  { code: 'OY', name: 'Oyo (Ibadan)', status: 'Planned (R3)', coordinator: 'Unassigned' },
  { code: 'KN', name: 'Kano', status: 'Planned (R3)', coordinator: 'Unassigned' },
];

export const dynamic = 'force-dynamic';

export default async function CoordinatorsPage() {
  let rows: StateRow[] = SEED_STATES;
  let live = false;

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('states')
      .select('code, name, is_active')
      .order('is_active', { ascending: false })
      .order('name', { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) {
      live = true;
      rows = data.map((s: Record<string, any>) => ({
        code: s.code,
        name: s.name,
        status: s.is_active ? 'Active MVP' : 'Planned (R3)',
        coordinator: s.code === 'FCT' ? 'Yusuf Bello' : 'Unassigned',
      }));
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold text-gm-purpleSoft uppercase tracking-wider">
            Sec. 3.7 · Release 3 Nationwide Rollout
          </p>
          <h1 className="text-2xl font-bold mt-0.5">State Coordinators</h1>
          <p className="text-sm text-gm-muted mt-1">
            Scoped local oversight for musician verification and communities — zero access to private messages or financial records.
          </p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${live ? 'bg-gm-success/20 text-gm-success' : 'bg-gm-orange/20 text-gm-orange'}`}>
          {live ? `● Live (${rows.length} states)` : 'Seed Preview (run 6-line SQL)'}
        </span>
      </div>

      <div className="rounded-2xl bg-gm-charcoal border border-gm-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-gm-muted border-b border-gm-border bg-gm-surface/60">
            <tr>
              <th className="p-3.5">Code</th>
              <th className="p-3.5">State / Territory</th>
              <th className="p-3.5">Coordinator</th>
              <th className="p-3.5">Rollout Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gm-border">
            {rows.map((s) => (
              <tr key={s.code}>
                <td className="p-3.5 font-mono text-gm-muted whitespace-nowrap">{s.code}</td>
                <td className="p-3.5 font-semibold text-gm-text">{s.name}</td>
                <td className="p-3.5 text-gm-muted whitespace-nowrap">{s.coordinator}</td>
                <td className="p-3.5 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      s.status === 'Active MVP'
                        ? 'bg-gm-success/20 text-gm-success'
                        : 'bg-gm-purple/20 text-gm-purpleSoft'
                    }`}
                  >
                    {s.status}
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
