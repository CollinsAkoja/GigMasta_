import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenShell } from '@/components/ScreenShell';
import { useAppStore } from '@/store/useAppStore';
import { COLORS } from '@/theme/tokens';

export default function ChatThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { chats, sendMessage } = useAppStore();
  const [draft, setDraft] = useState('');
  const chat = chats.find((c) => c.id === id);

  if (!chat) return null;

  const submit = () => {
    if (!draft.trim()) return;
    sendMessage(chat.id, draft.trim());
    setDraft('');
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScreenShell maxWidth={720} style={{ flex: 1 }}>
      <View className="px-4 py-3 flex-row items-center gap-3 border-b border-gm-border">
        <Pressable onPress={() => router.back()} className="px-2.5 py-1.5 rounded-lg bg-gm-surface">
          <Text className="text-xs font-bold text-gm-text">←</Text>
        </Pressable>
        <View>
          <Text className="text-sm font-bold text-gm-text">{chat.name}</Text>
          <Text className="text-xs text-gm-purpleSoft">{chat.context}</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-3" contentContainerStyle={{ gap: 8 }}>
        {chat.messages.map((m, idx) => (
          <View
            key={idx}
            className={`max-w-[82%] px-3 py-2 rounded-2xl ${
              m.from === 'me'
                ? 'self-end bg-gm-purple'
                : 'self-start bg-gm-charcoal border border-gm-border'
            }`}
          >
            <Text className="text-xs text-gm-text">{m.text}</Text>
            <Text className="text-xs text-gm-text/75 mt-1 text-right">{m.time}</Text>
          </View>
        ))}
      </ScrollView>

      <View className="px-4 py-3 flex-row gap-2 border-t border-gm-border">
        <TextInput
          value={draft}
          onChangeText={setDraft}
          accessibilityLabel="Chat message"
          placeholder="Message..."
          placeholderTextColor={COLORS.muted}
          className="flex-1 px-3 py-2.5 rounded-xl bg-gm-charcoal border border-gm-border text-xs text-gm-text"
        />
        <Pressable onPress={submit} className="px-4 py-2.5 rounded-xl bg-gm-orange justify-center">
          <Text className="text-xs font-bold text-gm-black">Send</Text>
        </Pressable>
      </View>
      </ScreenShell>
    </SafeAreaView>
  );
}
