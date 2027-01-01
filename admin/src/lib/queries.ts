import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  AdminGig,
  AuditLog,
  LedgerEntry,
  ModerationReport,
  SEED_ADMIN_GIGS,
  SEED_AUDIT_LOGS,
  SEED_LEDGER,
  SEED_REPORTS,
  SEED_VERIFICATIONS,
  VerificationItem,
} from '@/data/mock';

export async function loadAdminGigs(): Promise<{ items: AdminGig[]; live: boolean }> {
  if (!isSupabaseConfigured) return { items: SEED_ADMIN_GIGS, live: false };
  const { data, error } = await supabase
    .from('gigs')
    .select(
      `
      id, title, event_date, budget_ngn, status,
      organiser:user_profiles!gigs_organiser_id_fkey (full_name, stage_name),
      venue:event_venues (city_area, pin_confirmed),
      positions:gig_positions (quantity_needed, quantity_filled)
    `
    )
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return { items: SEED_ADMIN_GIGS, live: false };
  const items: AdminGig[] = data.map((row: Record<string, any>) => {
    const positions = Array.isArray(row.positions) ? row.positions : [];
    const positionsOpen = positions.reduce(
      (sum: number, p: Record<string, any>) =>
        sum + Math.max(0, Number(p.quantity_needed ?? 0) - Number(p.quantity_filled ?? 0)),
      0
    );
    const statusMap: Record<string, AdminGig['status']> = {
      open: 'Open',
      confirmed: 'Confirmed',
      disputed: 'Disputed',
    };
    return {
      id: String(row.id).slice(0, 8).toUpperCase(),
      title: row.title,
      organiser: row.organiser?.stage_name || row.organiser?.full_name || 'Organiser',
      area: row.venue?.city_area || 'Abuja',
      date: row.event_date || 'TBD',
      budget: Number(row.budget_ngn ?? 0),
      positionsOpen,
      pinConfirmed: Boolean(row.venue?.pin_confirmed),
      status: statusMap[String(row.status)] ?? 'Open',
    };
  });
  return { items, live: true };
}

export async function loadReports(): Promise<{ items: ModerationReport[]; live: boolean }> {
  if (!isSupabaseConfigured) return { items: SEED_REPORTS, live: false };
  const { data, error } = await supabase
    .from('reports')
    .select('id, report_code, report_type, target_label, severity, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return { items: SEED_REPORTS, live: false };
  return {
    items: data.map((r: Record<string, any>) => ({
      id: r.report_code || r.id,
      type: r.report_type,
      target: r.target_label,
      reporter: 'Verified User',
      severity: r.severity,
      createdAt: new Date(r.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }),
      status: r.status,
    })),
    live: true,
  };
}

export async function loadLedger(): Promise<{ items: LedgerEntry[]; live: boolean }> {
  if (!isSupabaseConfigured) return { items: SEED_LEDGER, live: false };
  const { data, error } = await supabase
    .from('payment_transactions')
    .select('reference, purpose, related_id, amount_ngn, commission_pct, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return { items: SEED_LEDGER, live: false };
  const purposeLabel: Record<string, LedgerEntry['purpose']> = {
    booking: 'Booking',
    track_purchase: 'Single Track',
    weekly_subscription: 'Weekly Sub',
    store_asset: 'Single Track',
  };
  const statusLabel: Record<string, LedgerEntry['status']> = {
    verified: 'Verified',
    pending: 'Pending',
    refunded: 'Held',
    failed: 'Pending',
  };
  return {
    items: data.map((tx: Record<string, any>) => {
      const gross = Number(tx.amount_ngn ?? 0);
      const comm = Math.round((gross * Number(tx.commission_pct ?? 10)) / 100);
      return {
        ref: tx.reference,
        purpose: purposeLabel[tx.purpose] ?? 'Booking',
        party: tx.related_id || 'Platform Transaction',
        gross,
        commission: comm,
        net: gross - comm,
        status: statusLabel[tx.status] ?? 'Pending',
        timestamp: new Date(tx.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }),
      };
    }),
    live: true,
  };
}

export async function loadAuditLogs(): Promise<{ items: AuditLog[]; live: boolean }> {
  if (!isSupabaseConfigured) return { items: SEED_AUDIT_LOGS, live: false };
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, actor_label, actor_role, action, target, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return { items: SEED_AUDIT_LOGS, live: false };
  return {
    items: data.map((l: Record<string, any>) => ({
      id: String(l.id).slice(0, 8).toUpperCase(),
      actor: l.actor_label,
      role: l.actor_role,
      action: l.action,
      target: l.target,
      timestamp: new Date(l.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }),
    })),
    live: true,
  };
}

export async function loadVerifications(): Promise<{ items: VerificationItem[]; live: boolean }> {
  if (!isSupabaseConfigured) return { items: SEED_VERIFICATIONS, live: false };
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, full_name, stage_name, city_area, identity_verified, portfolio_verified, created_at')
    .or('identity_verified.eq.false,portfolio_verified.eq.false')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return { items: SEED_VERIFICATIONS, live: false };
  return {
    items: data.map((u: Record<string, any>) => ({
      id: u.id,
      name: u.full_name,
      stageName: u.stage_name || u.full_name,
      area: u.city_area || 'Abuja, FCT',
      role: 'Music Professional',
      badgeRequested: u.identity_verified ? 'Portfolio' : 'Identity (NIN/ID)',
      submitted: new Date(u.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' }),
      status: 'Pending',
    })),
    live: true,
  };
}

export async function appendAuditLog(entry: {
  actorLabel: string;
  actorRole: string;
  action: string;
  target: string;
}): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.from('audit_logs').insert({
    actor_label: entry.actorLabel,
    actor_role: entry.actorRole,
    action: entry.action,
    target: entry.target,
  });
}
