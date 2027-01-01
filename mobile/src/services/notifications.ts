import { Platform } from 'react-native';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type NotificationCategory =
  | 'gig_match'
  | 'gig_invite'
  | 'booking_update'
  | 'message'
  | 'payment'
  | 'community'
  | 'system';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

/**
 * Save an Expo Push Token to Supabase for targeted Abuja gig & booking alerts.
 * On physical devices, pair with `expo-notifications` (`getExpoPushTokenAsync`)
 * once your EAS Project ID is added to `app.json`.
 */
export async function registerPushToken(userId: string, expoPushToken: string): Promise<void> {
  if (!isSupabaseConfigured || !userId || !expoPushToken) return;
  const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
  await supabase.from('push_tokens').upsert(
    {
      user_id: userId,
      expo_push_token: expoPushToken,
      platform,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'expo_push_token' }
  );
}

/** Fetch recent in-app notifications for the signed-in user (returns [] in demo mode). */
export async function fetchNotifications(userId: string): Promise<NotificationItem[]> {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('id, category, title, body, read_at, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);

  if (error || !data) return [];
  return data.map((row: Record<string, any>) => ({
    id: row.id,
    category: row.category as NotificationCategory,
    title: row.title,
    body: row.body,
    readAt: row.read_at ?? null,
    createdAt: row.created_at,
  }));
}

export async function markNotificationRead(id: string): Promise<void> {
  if (!isSupabaseConfigured || !id) return;
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id);
}
