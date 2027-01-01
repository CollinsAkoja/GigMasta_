import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';
import { useAppStore } from '@/store/useAppStore';

export default function MessagesScreen() {
  const router = useRouter();
  const { chats, markChatRead } = useAppStore();

  return (
    <SafeAreaView className="flex-1 bg-gm-black" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 110, paddingTop: 12 }}>
        <ScreenShell maxWidth={720} style={{ paddingHorizontal: 18, gap: 12 }}>
        <View className="pt-2">
          <Text className="text-lg font-bold text-gm-text">Messages</Text>
          <Text className="text-xs text-gm-muted">Phone numbers stay private until you choose to share</Text>
        </View>

        {chats.map((c) => {
          const last = c.messages[c.messages.length - 1];
          return (
            <Pressable
              key={c.id}
              onPress={() => {
                markChatRead(c.id);
                router.push(`/chat/${c.id}`);
              }}
              className="rounded-2xl p-3.5 bg-gm-charcoal border border-gm-border flex-row items-center gap-3"
            >
              <View className={`w-11 h-11 rounded-2xl items-center justify-center ${c.unread ? 'bg-gm-purple' : 'bg-gm-surface'}`}>
                <Text className="text-xs font-bold text-gm-text">{c.initials}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gm-text">{c.name}</Text>
                <Text className="text-xs text-gm-purpleSoft">{c.context}</Text>
                <Text className="text-xs text-gm-muted mt-0.5" numberOfLines={1}>
                  {last?.text}
                </Text>
              </View>
              {c.unread > 0 && (
                <View className="w-5 h-5 rounded-full bg-gm-orange items-center justify-center">
                  <Text className="text-xs font-bold text-gm-black">{c.unread}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
