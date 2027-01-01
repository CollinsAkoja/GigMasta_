import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';
import { useR2Store } from '@/store/useR2Store';
import { useAppStore } from '@/store/useAppStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { createCollabRoomRemote, setCommunityMembershipRemote } from '@/services/r2Api';
import { COLORS } from '@/theme/tokens';

export default function CommunitiesScreen() {
  const router = useRouter();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const { communities, toggleCommunity, collabRooms, createCollabRoom } = useR2Store();
  const [roomTitle, setRoomTitle] = useState('');

  const addRoom = async () => {
    if (!roomTitle.trim()) return;
    const title = roomTitle.trim();
    try {
      if (isSupabaseConfigured && sessionUser) {
        await createCollabRoomRemote(sessionUser.id, title);
      }
      createCollabRoom(title);
      setRoomTitle('');
    } catch {
      Alert.alert('Could Not Create Room', 'The collaboration room was not saved. Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 36, paddingTop: 12 }}>
        <ScreenShell maxWidth={720} style={{ paddingHorizontal: 18, gap: 14 }}>
        <View className="flex-row items-center justify-between pt-3">
          <View>
            <Text className="text-xs font-bold text-gm-orange">RELEASE 2 · FR-012 &amp; FR-013</Text>
            <Text className="text-lg font-bold text-gm-text">Communities &amp; Collabs</Text>
          </View>
          <Pressable onPress={() => router.back()} className="px-3 py-1.5 rounded-lg bg-gm-surface">
            <Text className="text-xs font-semibold text-gm-text">Back</Text>
          </Pressable>
        </View>

        <Text className="text-xs font-bold uppercase text-gm-muted">Local &amp; Skill Communities</Text>
        {communities.map((c) => (
          <View
            key={c.id}
            className="rounded-2xl p-3.5 bg-gm-charcoal border border-gm-border flex-row items-center justify-between gap-2"
          >
            <View className="flex-1">
              <Text className="text-xs font-bold text-gm-text">{c.name}</Text>
              <Text className="text-xs text-gm-muted">
                {c.members} members · {c.scope}
              </Text>
            </View>
            <Pressable
              onPress={async () => {
                const nextJoin = !c.joined;
                try {
                  if (isSupabaseConfigured && sessionUser) {
                    await setCommunityMembershipRemote(c.id, sessionUser.id, nextJoin);
                  }
                  toggleCommunity(c.id);
                } catch {
                  Alert.alert('Could Not Update Membership', 'Please check your connection and try again.');
                }
              }}
              className={`px-3 py-1.5 rounded-xl ${c.joined ? 'bg-gm-surface' : 'bg-gm-purple'}`}
            >
              <Text className={`text-xs font-bold ${c.joined ? 'text-gm-success' : 'text-gm-text'}`}>
                {c.joined ? 'Joined' : 'Join'}
              </Text>
            </Pressable>
          </View>
        ))}

        <Text className="text-xs font-bold uppercase text-gm-muted mt-1">Collaboration Rooms</Text>
        <View className="flex-row gap-2">
          <TextInput
            value={roomTitle}
            onChangeText={setRoomTitle}
            accessibilityLabel="New collaboration room title"
            placeholder="New project room title..."
            placeholderTextColor={COLORS.muted}
            className="flex-1 px-3 py-2.5 rounded-xl bg-gm-charcoal border border-gm-border text-xs text-gm-text"
          />
          <Pressable onPress={addRoom} className="px-3.5 py-2.5 rounded-xl bg-gm-orange justify-center">
            <Text className="text-xs font-bold text-gm-black">Create</Text>
          </Pressable>
        </View>

        {collabRooms.map((r) => (
          <View key={r.id} className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-2">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-bold text-gm-text">{r.title}</Text>
              <View className="px-2 py-0.5 rounded-full bg-gm-orange/20">
                <Text className="text-xs text-gm-orange">{r.status}</Text>
              </View>
            </View>
            <View className="flex-row flex-wrap gap-1.5">
              {r.members.map((m) => (
                <View key={m} className="px-2 py-0.5 rounded-md bg-gm-surface border border-gm-border">
                  <Text className="text-xs text-gm-text">{m}</Text>
                </View>
              ))}
            </View>
            <Text className="text-xs text-gm-muted">{r.files} shared audio demos &amp; charts</Text>
          </View>
        ))}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
