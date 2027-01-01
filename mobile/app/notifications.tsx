import React, { useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, CheckCheck } from 'lucide-react-native';
import { ScreenShell } from '@/components/ScreenShell';
import { useAppStore } from '@/store/useAppStore';
import { COLORS } from '@/theme/tokens';

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, markAllNotificationsRead } = useAppStore();

  useEffect(() => {
    markAllNotificationsRead();
  }, [markAllNotificationsRead]);

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 36, paddingTop: 12 }}>
        <ScreenShell maxWidth={680} style={{ paddingHorizontal: 18, gap: 14 }}>
          <View className="flex-row items-center justify-between pt-2">
            <View className="flex-row items-center gap-2.5">
              <View className="w-10 h-10 rounded-2xl bg-gm-purple/20 items-center justify-center">
                <Bell size={18} color={COLORS.orange} />
              </View>
              <View>
                <Text className="text-lg font-bold text-gm-text">Notifications</Text>
                <Text className="text-xs text-gm-muted">FR-020 · Gig alerts, bookings &amp; payments</Text>
              </View>
            </View>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/discover'))}
              className="px-3.5 py-2 rounded-xl bg-gm-surface border border-gm-border"
            >
              <Text className="text-xs font-semibold text-gm-text">Close</Text>
            </Pressable>
          </View>

          <View className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-gm-success/10 border border-gm-success/30 self-start">
            <CheckCheck size={14} color={COLORS.success} />
            <Text className="text-xs font-medium text-gm-success">All caught up</Text>
          </View>

          <View className="gap-2.5">
            {notifications.map((n) => (
              <View
                key={n.id}
                className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-1"
              >
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-sm font-bold text-gm-text flex-1">{n.title}</Text>
                  <Text className="text-xs text-gm-muted">{n.time}</Text>
                </View>
                <Text className="text-xs text-gm-muted leading-5">{n.body}</Text>
              </View>
            ))}
          </View>
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
