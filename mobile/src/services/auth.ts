import { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { UserRole } from '@/types/models';

export interface SignUpInput {
  fullName: string;
  stageName?: string;
  phone?: string;
  email: string;
  password: string;
  primaryRole: UserRole;
  cityArea?: string;
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function signUpWithEmail(input: SignUpInput): Promise<Session | null> {
  if (!isSupabaseConfigured) {
    throw new Error('Add your real Supabase URL & anon key in mobile/.env to enable live signup.');
  }

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: {
        full_name: input.fullName.trim(),
        stage_name: input.stageName?.trim() || null,
        phone: input.phone?.trim() || null,
      },
    },
  });
  if (error) throw error;

  const user = data.user;
  if (user && data.session) {
    const { data: fctState } = await supabase
      .from('states')
      .select('id')
      .eq('code', 'FCT')
      .maybeSingle();

    await supabase.from('user_profiles').upsert({
      id: user.id,
      full_name: input.fullName.trim(),
      stage_name: input.stageName?.trim() || null,
      phone: input.phone?.trim() || null,
      state_id: fctState?.id ?? null,
      city_area: input.cityArea?.trim() || 'Abuja',
    });

    await supabase.from('user_roles').upsert({
      user_id: user.id,
      role: input.primaryRole,
    });
  }

  return data.session;
}

export async function signInWithEmail(email: string, password: string): Promise<Session> {
  if (!isSupabaseConfigured) {
    throw new Error('Add your real Supabase URL & anon key in mobile/.env to enable live login.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  if (!data.session) throw new Error('Login succeeded but no session was returned.');

  // Ensure profile row exists for users who confirmed their email before first login.
  const user = data.session.user;
  const { data: existing } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  if (!existing) {
    const { data: fctState } = await supabase
      .from('states')
      .select('id')
      .eq('code', 'FCT')
      .maybeSingle();
    await supabase.from('user_profiles').upsert({
      id: user.id,
      full_name: (user.user_metadata?.full_name as string) || user.email || 'GIGMASTA Member',
      stage_name: (user.user_metadata?.stage_name as string) || null,
      phone: (user.user_metadata?.phone as string) || null,
      state_id: fctState?.id ?? null,
      city_area: 'Abuja',
      email_verified: Boolean(user.email_confirmed_at),
    });
  }

  return data.session;
}

export async function sendPasswordReset(email: string): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error('Add your real Supabase URL & anon key in mobile/.env to enable password reset.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
