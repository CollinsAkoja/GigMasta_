import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';
import { useR2Store, FeedPost } from '@/store/useR2Store';
import { useAppStore } from '@/store/useAppStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { createFeedPostRemote, submitReportRemote, togglePostReactionRemote } from '@/services/r2Api';
import { COLORS } from '@/theme/tokens';

const TAGS: FeedPost['tag'][] = ['Availability', 'Collab Request', 'Gig Promo', 'Release'];

export default function FeedScreen() {
  const router = useRouter();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const { posts, toggleLike, addPost } = useR2Store();
  const [draft, setDraft] = useState('');
  const [tag, setTag] = useState<FeedPost['tag']>('Availability');

  const submit = async () => {
    if (!draft.trim()) return;
    const body = draft.trim();
    try {
      if (isSupabaseConfigured && sessionUser) {
        await createFeedPostRemote(sessionUser.id, tag, body);
      }
      addPost(tag, body);
      setDraft('');
    } catch {
      Alert.alert('Could Not Publish', 'Your update was not saved. Check your connection and try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 36, paddingTop: 12 }}>
        <ScreenShell maxWidth={680} style={{ paddingHorizontal: 18, gap: 14 }}>
        <View className="flex-row items-center justify-between pt-3">
          <View>
            <Text className="text-xs font-bold text-gm-orange">RELEASE 2 · FR-014</Text>
            <Text className="text-lg font-bold text-gm-text">Social Feed</Text>
          </View>
          <Pressable onPress={() => router.back()} className="px-3 py-1.5 rounded-lg bg-gm-surface">
            <Text className="text-xs font-semibold text-gm-text">Back</Text>
          </Pressable>
        </View>

        {/* Composer */}
        <View className="rounded-2xl p-3.5 bg-gm-charcoal border border-gm-border gap-2.5">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {TAGS.map((t) => (
              <Pressable
                key={t}
                onPress={() => setTag(t)}
                className={`px-2.5 py-1 rounded-full border ${
                  tag === t ? 'bg-gm-purple border-gm-purple' : 'bg-gm-surface border-gm-border'
                }`}
              >
                <Text className="text-xs text-gm-text font-medium">{t}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            accessibilityLabel="Feed post message"
            placeholder="Share availability, a gig promo, or collab request..."
            placeholderTextColor={COLORS.muted}
            multiline
            className="px-3 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text min-h-[60px]"
          />
          <Pressable onPress={submit} className="py-2.5 rounded-xl bg-gm-orange items-center">
            <Text className="text-xs font-bold text-gm-black">Publish Update</Text>
          </Pressable>
        </View>

        {posts.map((p) => (
          <View key={p.id} className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2.5">
                <View className="w-9 h-9 rounded-xl bg-gm-purple items-center justify-center">
                  <Text className="text-xs font-bold text-gm-text">{p.initials}</Text>
                </View>
                <View>
                  <Text className="text-xs font-bold text-gm-text">{p.author}</Text>
                  <Text className="text-xs text-gm-muted">
                    {p.role} · {p.time}
                  </Text>
                </View>
              </View>
              <View className="px-2 py-0.5 rounded-full bg-gm-purple/20">
                <Text className="text-xs text-gm-purpleSoft">{p.tag}</Text>
              </View>
            </View>
            <Text className="text-xs text-gm-text/90 leading-5">{p.text}</Text>
            <View className="flex-row items-center justify-between pt-2 border-t border-gm-border">
              <Pressable
                onPress={async () => {
                  const nextLiked = !p.liked;
                  try {
                    if (isSupabaseConfigured && sessionUser) {
                      await togglePostReactionRemote(p.id, sessionUser.id, nextLiked);
                    }
                    toggleLike(p.id);
                  } catch {
                    Alert.alert('Could Not Update', 'The reaction was not saved. Please try again.');
                  }
                }}
              >
                <Text className={`text-xs font-semibold ${p.liked ? 'text-gm-orange' : 'text-gm-muted'}`}>
                  {p.liked ? '♥' : '♡'} {p.likes}
                </Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  try {
                    if (isSupabaseConfigured && sessionUser) {
                      await submitReportRemote({
                        reporterId: sessionUser.id,
                        reportType: 'Other',
                        targetLabel: `Feed post by ${p.author}`,
                        targetEntity: 'post',
                        targetId: p.id,
                      });
                    }
                    Alert.alert('Reported', 'Sent to the Admin Moderation queue with an audit log.');
                  } catch {
                    Alert.alert('Could Not Report', 'The report was not sent. Please try again.');
                  }
                }}
              >
                <Text className="text-xs text-gm-muted">Report</Text>
              </Pressable>
            </View>
          </View>
        ))}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
