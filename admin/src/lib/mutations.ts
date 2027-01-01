import { isSupabaseConfigured, supabase } from '@/lib/supabase';

/**
 * Live Admin mutations — automatically append an immutable row to `audit_logs`
 * whenever Supabase is configured.
 */
export async function updateVerificationBadge(input: {
  profileId: string;
  targetName: string;
  badgeType: 'Identity (NIN/ID)' | 'Portfolio' | 'Organiser Business';
  approved: boolean;
}): Promise<void> {
  if (!isSupabaseConfigured) return;

  const field =
    input.badgeType === 'Portfolio' ? 'portfolio_verified' : 'identity_verified';
  const { error } = await supabase
    .from('user_profiles')
    .update({ [field]: input.approved })
    .eq('id', input.profileId);
  if (error) throw error;

  await supabase.from('audit_logs').insert({
    actor_label: 'Admin Console',
    actor_role: 'Super Admin',
    action: `${input.approved ? 'Approved' : 'Rejected'} ${input.badgeType} badge`,
    target: input.targetName,
  });
}

export async function updateModerationReport(input: {
  reportId: string;
  targetLabel: string;
  status: 'Escalated' | 'Resolved';
}): Promise<void> {
  if (!isSupabaseConfigured) return;

  const { error } = await supabase
    .from('reports')
    .update({ status: input.status })
    .eq('report_code', input.reportId);
  if (error) {
    await supabase.from('reports').update({ status: input.status }).eq('id', input.reportId);
  }

  await supabase.from('audit_logs').insert({
    actor_label: 'Admin Console',
    actor_role: 'Moderator',
    action: `Marked report ${input.reportId} as ${input.status}`,
    target: input.targetLabel,
  });
}
