import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  CollabRoom,
  CommunityItem,
  DigitalAsset,
  FeedPost,
  StoreTrack,
  WalletTxn,
} from '@/store/useR2Store';

// ============================================================
// Social Feed (FR-014)
// ============================================================
export async function fetchFeedPosts(): Promise<FeedPost[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      id, tag, body, like_count, created_at,
      author:user_profiles!posts_author_id_fkey (full_name, stage_name, city_area)
    `
    )
    .order('created_at', { ascending: false })
    .limit(40);

  if (error || !data) return null;
  return data.map((r: Record<string, any>) => {
    const name = r.author?.stage_name || r.author?.full_name || 'GIGMASTA Member';
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((s: string) => s[0]?.toUpperCase() ?? '')
      .join('');
    return {
      id: r.id,
      author: name,
      initials: initials || 'GM',
      role: r.author?.city_area || 'Abuja, FCT',
      time: new Date(r.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' }),
      tag: r.tag as FeedPost['tag'],
      text: r.body,
      likes: Number(r.like_count ?? 0),
      liked: false,
    };
  });
}

export async function createFeedPostRemote(
  authorId: string,
  tag: FeedPost['tag'],
  body: string
): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('posts')
    .insert({ author_id: authorId, tag, body })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function togglePostReactionRemote(
  postId: string,
  userId: string,
  liked: boolean
): Promise<void> {
  if (!isSupabaseConfigured) return;
  if (liked) {
    await supabase
      .from('post_reactions')
      .upsert({ post_id: postId, user_id: userId, reaction: 'like' });
  } else {
    await supabase
      .from('post_reactions')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', userId);
  }
}

export async function submitReportRemote(input: {
  reporterId: string;
  reportType: 'Copyright Claim' | 'Spam / Scam' | 'Harassment' | 'Wrong Venue Pin' | 'Other';
  targetLabel: string;
  targetEntity?: string;
  targetId?: string;
}): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.from('reports').insert({
    reporter_id: input.reporterId,
    report_type: input.reportType,
    target_label: input.targetLabel,
    target_entity: input.targetEntity ?? null,
    target_id: input.targetId ?? null,
  });
}

// ============================================================
// Communities & Collaboration Rooms (FR-012, FR-013)
// ============================================================
export async function fetchCommunities(userId?: string): Promise<CommunityItem[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('communities')
    .select('id, name, scope_type, community_members(user_id)')
    .order('name', { ascending: true });

  if (error || !data) return null;
  return data.map((c: Record<string, any>) => {
    const members = Array.isArray(c.community_members) ? c.community_members : [];
    const joined = Boolean(userId && members.some((m: { user_id: string }) => m.user_id === userId));
    return {
      id: c.id,
      name: c.name,
      scope: c.scope_type,
      members: members.length.toLocaleString('en-NG'),
      joined,
    };
  });
}

export async function setCommunityMembershipRemote(
  communityId: string,
  userId: string,
  join: boolean
): Promise<void> {
  if (!isSupabaseConfigured) return;
  if (join) {
    await supabase
      .from('community_members')
      .upsert({ community_id: communityId, user_id: userId, member_role: 'member' });
  } else {
    await supabase
      .from('community_members')
      .delete()
      .eq('community_id', communityId)
      .eq('user_id', userId);
  }
}

export async function createCollabRoomRemote(
  ownerId: string,
  title: string
): Promise<CollabRoom | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('collaboration_rooms')
    .insert({ owner_id: ownerId, title, status: 'Planning' })
    .select('id, title, status')
    .single();
  if (error) throw error;
  await supabase
    .from('collaboration_members')
    .insert({ room_id: data.id, user_id: ownerId, project_role: 'Owner' });
  return { id: data.id, title: data.title, status: data.status, members: ['Owner'], files: 0 };
}

// ============================================================
// Music Store & Digital Creator Store (FR-015, FR-016)
// ============================================================
export async function fetchStoreTracks(userId?: string): Promise<StoreTrack[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('music_tracks')
    .select(
      `
      id, title, genre, price_ngn,
      artist:user_profiles!music_tracks_artist_id_fkey (full_name, stage_name)
    `
    )
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  let unlockedIds = new Set<string>();
  if (userId) {
    const { data: ents } = await supabase
      .from('music_access_entitlements')
      .select('track_id')
      .eq('user_id', userId)
      .eq('entitlement_type', 'single_track');
    if (ents) unlockedIds = new Set(ents.map((e: { track_id: string }) => e.track_id));
  }

  return data.map((t: Record<string, any>) => ({
    id: t.id,
    title: t.title,
    artist: t.artist?.stage_name || t.artist?.full_name || 'Artist',
    genre: t.genre,
    priceNgn: Number(t.price_ngn ?? 500),
    unlocked: unlockedIds.has(t.id),
  }));
}

export async function publishTrackWithDeclarationRemote(input: {
  artistId: string;
  title: string;
  genre: string;
  priceNgn?: number;
}): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const { data: track, error: trErr } = await supabase
    .from('music_tracks')
    .insert({
      artist_id: input.artistId,
      title: input.title,
      genre: input.genre,
      price_ngn: input.priceNgn ?? 500,
      status: 'pending_review',
    })
    .select('id')
    .single();
  if (trErr) throw trErr;

  const { error: decErr } = await supabase.from('music_ownership_declarations').insert({
    track_id: track.id,
    declarant_id: input.artistId,
    owns_or_authorised: true,
    license_note: 'Creator declared ownership/authorisation via mobile publish flow.',
  });
  if (decErr) throw decErr;
  return track.id;
}

export async function fetchDigitalAssets(userId?: string): Promise<DigitalAsset[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('digital_products')
    .select(
      `
      id, title, asset_type, license_tier, price_ngn,
      creator:user_profiles!digital_products_creator_id_fkey (full_name, stage_name)
    `
    )
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  let boughtIds = new Set<string>();
  if (userId) {
    const { data: orders } = await supabase
      .from('product_orders')
      .select('product_id')
      .eq('buyer_id', userId);
    if (orders) boughtIds = new Set(orders.map((o: { product_id: string }) => o.product_id));
  }

  return data.map((p: Record<string, any>) => ({
    id: p.id,
    title: p.title,
    creator: p.creator?.stage_name || p.creator?.full_name || 'Creator',
    assetType: p.asset_type,
    licenseTier: p.license_tier,
    priceNgn: Number(p.price_ngn ?? 0),
    purchased: boughtIds.has(p.id),
  }));
}

// ============================================================
// Wallet & Payouts (FR-017, FR-018)
// ============================================================
export async function fetchWalletSummary(userId: string): Promise<{
  gross: number;
  commission: number;
  pending: number;
  available: number;
  txns: WalletTxn[];
} | null> {
  if (!isSupabaseConfigured || !userId) return null;
  const { data, error } = await supabase
    .from('musician_earnings')
    .select('id, entry_type, amount_ngn, status, note, created_at')
    .eq('musician_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return null;

  let gross = 0;
  let commission = 0;
  let pending = 0;
  let available = 0;

  const txns: WalletTxn[] = data.map((row: Record<string, any>) => {
    const amt = Number(row.amount_ngn ?? 0);
    if (row.entry_type === 'credit') {
      gross += amt;
      if (row.status === 'pending') pending += amt;
      if (row.status === 'available') available += amt;
    } else if (row.entry_type === 'commission_debit') {
      commission += Math.abs(amt);
      if (row.status === 'available') available -= Math.abs(amt);
    } else if (row.entry_type === 'withdrawal' || row.entry_type === 'reversal') {
      available -= Math.abs(amt);
    }
    const positive = row.entry_type === 'credit';
    return {
      id: row.id,
      label: row.note || row.entry_type,
      amount: `${positive ? '+' : '−'}₦${Math.abs(amt).toLocaleString('en-NG')}`,
      positive,
      status: row.status,
    };
  });

  return { gross, commission, pending, available: Math.max(0, available), txns };
}

export async function requestWithdrawalRemote(
  userId: string,
  amountNgn: number
): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('withdrawal_requests').insert({
    user_id: userId,
    amount_ngn: amountNgn,
    status: 'pending',
  });
  if (error) throw error;
}
