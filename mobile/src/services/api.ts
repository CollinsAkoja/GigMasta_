import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { AvailabilityStatus, Gig, Skill, SocialLink, SocialPlatform } from '@/types/models';

export async function fetchOpenGigs(): Promise<Gig[] | null> {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from('gigs')
    .select(
      `
      id, title, description, category, event_date, start_time, end_time, budget_ngn,
      venue:event_venues (id, venue_name, formatted_address, city_area, google_place_id, lat, lng, gate_instructions, pin_confirmed),
      organiser:user_profiles!gigs_organiser_id_fkey (full_name, stage_name, email_verified, phone_verified),
      positions:gig_positions (role_name, quantity_needed, quantity_filled)
    `
    )
    .eq('status', 'open')
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  return data.map((row: Record<string, any>) => {
    const v = row.venue ?? {};
    const org = row.organiser ?? {};
    return {
      id: row.id,
      title: row.title,
      category: row.category,
      organiser: org.stage_name || org.full_name || 'Event Organiser',
      organiserVerified: Boolean(org.email_verified && org.phone_verified),
      area: v.city_area || 'Abuja',
      date: row.event_date,
      time: `${String(row.start_time ?? '').slice(0, 5)} – ${String(row.end_time ?? '').slice(0, 5)}`,
      budget: row.budget_ngn,
      positions: (row.positions ?? []).map((p: Record<string, any>) => ({
        role: p.role_name,
        needed: p.quantity_needed,
        filled: p.quantity_filled,
      })),
      genres: [],
      matchScore: 90,
      venue: {
        id: v.id || '',
        name: v.venue_name || 'Abuja Venue',
        address: v.formatted_address || '',
        area: v.city_area || 'Abuja',
        placeId: v.google_place_id || '',
        lat: Number(v.lat ?? 9.0765),
        lng: Number(v.lng ?? 7.4951),
        gateInstructions: v.gate_instructions || '',
        pinConfirmed: Boolean(v.pin_confirmed),
      },
      description: row.description || '',
    };
  });
}

export async function createGigWithVenue(input: {
  organiserId: string;
  title: string;
  category: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  budgetNgn: number;
  roles: string[];
  venue: {
    googlePlaceId?: string;
    name: string;
    address: string;
    area: string;
    lat: number;
    lng: number;
    gateInstructions: string;
  };
}): Promise<string> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured yet.');

  const { data: venueRow, error: venueErr } = await supabase
    .from('event_venues')
    .insert({
      google_place_id: input.venue.googlePlaceId ?? null,
      venue_name: input.venue.name,
      formatted_address: input.venue.address,
      city_area: input.venue.area,
      lat: input.venue.lat,
      lng: input.venue.lng,
      gate_instructions: input.venue.gateInstructions,
      pin_confirmed: true,
      created_by: input.organiserId,
    })
    .select('id')
    .single();
  if (venueErr) throw venueErr;

  const { data: gigRow, error: gigErr } = await supabase
    .from('gigs')
    .insert({
      organiser_id: input.organiserId,
      venue_id: venueRow.id,
      title: input.title,
      category: input.category,
      description: input.description,
      event_date: input.eventDate,
      start_time: input.startTime,
      end_time: input.endTime,
      budget_ngn: input.budgetNgn,
      status: 'open',
    })
    .select('id')
    .single();
  if (gigErr) throw gigErr;

  if (input.roles.length > 0) {
    const { error: posErr } = await supabase.from('gig_positions').insert(
      input.roles.map((role) => ({
        gig_id: gigRow.id,
        role_name: role,
        quantity_needed: 1,
        quantity_filled: 0,
      }))
    );
    if (posErr) throw posErr;
  }

  return gigRow.id;
}

export async function submitGigApplication(input: {
  gigId: string;
  musicianId: string;
  positionName: string;
  quotedFeeNgn: number;
  message?: string;
}): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('gig_applications').insert({
    gig_id: input.gigId,
    musician_id: input.musicianId,
    position_name: input.positionName,
    quoted_fee_ngn: input.quotedFeeNgn,
    message: input.message ?? null,
    status: 'submitted',
  });
  if (error) throw error;
}

export async function createSkillRemote(userId: string, skill: Omit<Skill, 'id'>): Promise<Skill | null> {
  if (!isSupabaseConfigured) return null;
  const numericRate = Number(skill.rate.replace(/[^\d]/g, '')) || null;
  const { data, error } = await supabase
    .from('user_skills')
    .insert({
      user_id: userId,
      category: skill.category,
      instrument_or_skill: skill.name,
      skill_level: skill.level,
      years_experience: Number(skill.years.replace(/[^\d.]/g, '')) || 0,
      genres: skill.genres.split(',').map((g) => g.trim()).filter(Boolean),
      booking_rate_ngn: numericRate,
    })
    .select('id')
    .single();
  if (error) throw error;
  return { ...skill, id: data.id };
}

export async function upsertSocialLinkRemote(
  userId: string,
  platform: SocialPlatform,
  url: string
): Promise<SocialLink | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('user_social_links')
    .upsert({ user_id: userId, platform, url }, { onConflict: 'user_id,platform' })
    .select('id, platform, url')
    .single();
  if (error) throw error;
  return data as SocialLink;
}

export async function deleteSocialLinkRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('user_social_links').delete().eq('id', id);
  if (error) throw error;
}

export async function saveAvailabilityDayRemote(
  userId: string,
  isoDate: string,
  status: AvailabilityStatus
): Promise<void> {
  if (!isSupabaseConfigured) return;
  const mapped = status === 'selected' ? 'selected_hours' : status;
  const { error } = await supabase
    .from('availability_days')
    .upsert({ user_id: userId, available_date: isoDate, status: mapped });
  if (error) throw error;
}
