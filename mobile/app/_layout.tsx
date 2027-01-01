import '../global.css';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { COLORS } from '@/theme/tokens';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import { ToastProvider } from '@/components/AppToast';

const queryClient = new QueryClient();

export default function RootLayout() {
  const setSessionUser = useAppStore((s) => s.setSessionUser);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) {
        setSessionUser({
          id: u.id,
          email: u.email ?? '',
          fullName: (u.user_metadata?.full_name as string) || 'GIGMASTA Member',
          stageName:
            (u.user_metadata?.stage_name as string) ||
            (u.user_metadata?.full_name as string) ||
            'GIGMASTA Member',
        });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setSessionUser(
        u
          ? {
              id: u.id,
              email: u.email ?? '',
              fullName: (u.user_metadata?.full_name as string) || 'GIGMASTA Member',
              stageName:
                (u.user_metadata?.stage_name as string) ||
                (u.user_metadata?.full_name as string) ||
                'GIGMASTA Member',
            }
          : null
      );
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [setSessionUser]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);

  return (
    <ToastProvider>
      <Head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#151A20" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" backgroundColor={COLORS.black} />
          <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.black },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'GIGMASTA — Abuja Music Marketplace' }} />
          <Stack.Screen name="auth" options={{ presentation: 'modal', title: 'Sign In · GIGMASTA' }} />
          <Stack.Screen name="(tabs)" options={{ title: 'GIGMASTA' }} />
          <Stack.Screen name="gig/[id]" options={{ presentation: 'modal', title: 'Gig Details · GIGMASTA' }} />
          <Stack.Screen name="chat/[id]" options={{ title: 'Chat · GIGMASTA' }} />
          <Stack.Screen name="digital-id" options={{ presentation: 'modal', title: 'Digital Musician ID · GIGMASTA' }} />
          <Stack.Screen name="notifications" options={{ presentation: 'modal', title: 'Notifications · GIGMASTA' }} />
          <Stack.Screen name="feed" options={{ title: 'Social Feed · GIGMASTA' }} />
          <Stack.Screen name="communities" options={{ title: 'Communities · GIGMASTA' }} />
          <Stack.Screen name="music" options={{ title: 'Music & Loops Store · GIGMASTA' }} />
          <Stack.Screen name="wallet" options={{ title: 'Wallet & Earnings · GIGMASTA' }} />
          <Stack.Screen name="ecosystem" options={{ title: 'Bands, Studios & Gear · GIGMASTA' }} />
          <Stack.Screen name="release-labs" options={{ title: 'Later Releases · GIGMASTA' }} />
          <Stack.Screen name="opening-demo" options={{ title: 'Opening Experience Demo · GIGMASTA' }} />
          <Stack.Screen name="opening-deck-demo" options={{ title: 'Opening Deck Motion Demo · GIGMASTA' }} />
          <Stack.Screen name="opening-title-preview" options={{ title: 'Opening Title Preview · GIGMASTA' }} />
          <Stack.Screen name="verify" options={{ presentation: 'modal', title: 'Verification Center · GIGMASTA' }} />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ToastProvider>
  );
}
