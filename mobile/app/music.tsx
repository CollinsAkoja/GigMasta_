import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';
import { useR2Store } from '@/store/useR2Store';
import { useAppStore } from '@/store/useAppStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { publishTrackWithDeclarationRemote } from '@/services/r2Api';
import { COLORS, formatNaira } from '@/theme/tokens';

export default function MusicStoreScreen() {
  const router = useRouter();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const {
    tracks,
    assets,
    weeklySubActive,
    toggleWeeklySub,
    purchaseTrack,
    publishTrack,
    purchaseAsset,
  } = useR2Store();

  const [tab, setTab] = useState<'tracks' | 'assets' | 'upload'>('tracks');
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Afro-Gospel');
  const [ownsRights, setOwnsRights] = useState(false);

  const handleUpload = async () => {
    if (!ownsRights) {
      Alert.alert(
        'Copyright Declaration Required',
        'Confirm you own or are authorised to distribute this audio before publishing.'
      );
      return;
    }
    const cleanTitle = title.trim() || 'Abuja Live Session';
    const cleanGenre = genre.trim() || 'Gospel';
    try {
      if (isSupabaseConfigured && sessionUser) {
        await publishTrackWithDeclarationRemote({
          artistId: sessionUser.id,
          title: cleanTitle,
          genre: cleanGenre,
        });
      }
      publishTrack(cleanTitle, cleanGenre);
      setTitle('');
      setOwnsRights(false);
      setTab('tracks');
      Alert.alert('Submitted', 'Track added with ownership declaration recorded.');
    } catch {
      Alert.alert('Could Not Submit', 'The track was not published. Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 36, paddingTop: 12 }}>
        <ScreenShell maxWidth={760} style={{ paddingHorizontal: 18, gap: 14 }}>
        <View className="flex-row items-center justify-between pt-3">
          <View>
            <Text className="text-xs font-bold text-gm-orange">RELEASE 2 · FR-015 &amp; FR-016</Text>
            <Text className="text-lg font-bold text-gm-text">Music &amp; Creator Store</Text>
          </View>
          <Pressable onPress={() => router.back()} className="px-3 py-1.5 rounded-lg bg-gm-surface">
            <Text className="text-xs font-semibold text-gm-text">Back</Text>
          </Pressable>
        </View>

        <View className="flex-row p-1 rounded-xl bg-gm-charcoal border border-gm-border gap-1">
          {[
            ['tracks', 'Music'],
            ['assets', 'Loops & Stems'],
            ['upload', 'Publish'],
          ].map(([k, lbl]) => (
            <Pressable
              key={k}
              onPress={() => setTab(k as 'tracks' | 'assets' | 'upload')}
              className={`flex-1 py-2 rounded-lg items-center ${tab === k ? 'bg-gm-purple' : ''}`}
            >
              <Text className={`text-xs font-semibold ${tab === k ? 'text-gm-text' : 'text-gm-muted'}`}>
                {lbl}
              </Text>
            </Pressable>
          ))}
        </View>

        {tab === 'tracks' && (
          <>
            <View className="rounded-2xl p-4 bg-gm-charcoal border border-gm-purple/50 gap-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-xs font-bold text-gm-orange">WEEKLY LISTENING PASS</Text>
                <Text className="text-xs font-bold text-gm-text">₦300 / week</Text>
              </View>
              <Text className="text-xs text-gm-muted">
                Separate product from ₦500 single-track ownership. Entitlements stored independently from payments.
              </Text>
              <Pressable
                onPress={toggleWeeklySub}
                className={`py-2.5 rounded-xl items-center ${weeklySubActive ? 'bg-gm-success' : 'bg-gm-orange'}`}
              >
                <Text className="text-xs font-bold text-gm-black">
                  {weeklySubActive ? 'Active Listening Pass ✓' : 'Subscribe · ₦300 / week'}
                </Text>
              </Pressable>
            </View>

            {tracks.map((tr) => {
              const hasAccess = tr.unlocked || weeklySubActive;
              return (
                <View
                  key={tr.id}
                  className="rounded-2xl p-3.5 bg-gm-charcoal border border-gm-border flex-row items-center justify-between gap-2"
                >
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-gm-text">{tr.title}</Text>
                    <Text className="text-xs text-gm-muted">
                      {tr.artist} · {tr.genre}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      hasAccess
                        ? Alert.alert('Now Playing', `${tr.title} by ${tr.artist}`)
                        : purchaseTrack(tr.id)
                    }
                    className={`px-3 py-2 rounded-xl ${hasAccess ? 'bg-gm-success/20' : 'bg-gm-purple'}`}
                  >
                    <Text className={`text-xs font-bold ${hasAccess ? 'text-gm-success' : 'text-gm-text'}`}>
                      {hasAccess ? 'Play ▶' : formatNaira(tr.priceNgn)}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </>
        )}

        {tab === 'assets' && (
          <>
            <Text className="text-xs text-gm-muted">
              Watermarked previews &amp; expiring signed download URLs. Audio plugins/VST store deferred to R3.
            </Text>
            {assets.map((a) => (
              <View key={a.id} className="rounded-2xl p-3.5 bg-gm-charcoal border border-gm-border gap-2">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-gm-text">{a.title}</Text>
                    <Text className="text-xs text-gm-muted">
                      {a.creator} · {a.assetType}
                    </Text>
                  </View>
                  <View className="px-2 py-0.5 rounded-full bg-gm-purple/20">
                    <Text className="text-xs text-gm-purpleSoft">{a.licenseTier}</Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-between pt-2 border-t border-gm-border">
                  <Text className="text-sm font-bold text-gm-text">{formatNaira(a.priceNgn)}</Text>
                  <Pressable
                    onPress={() =>
                      a.purchased
                        ? Alert.alert('Download Ready', 'Signed download URL generated (expires in 15m).')
                        : purchaseAsset(a.id)
                    }
                    className={`px-3.5 py-2 rounded-xl ${a.purchased ? 'bg-gm-success/20' : 'bg-gm-orange'}`}
                  >
                    <Text className={`text-xs font-bold ${a.purchased ? 'text-gm-success' : 'text-gm-black'}`}>
                      {a.purchased ? 'Download ✓' : 'Buy License'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </>
        )}

        {tab === 'upload' && (
          <View className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-3">
            <Text className="text-sm font-bold text-gm-text">Upload &amp; Declare Rights</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              accessibilityLabel="Track or pack title"
              placeholder="Track or pack title"
              placeholderTextColor={COLORS.muted}
              className="px-3 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text"
            />
            <TextInput
              value={genre}
              onChangeText={setGenre}
              accessibilityLabel="Music genre"
              placeholder="Genre"
              placeholderTextColor={COLORS.muted}
              className="px-3 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text"
            />
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-gm-text flex-1 pr-2">
                I own or have permission to distribute this audio.
              </Text>
              <Switch
                value={ownsRights}
                onValueChange={setOwnsRights}
                trackColor={{ true: COLORS.orange, false: COLORS.border }}
              />
            </View>
            <Pressable onPress={handleUpload} className="py-3 rounded-xl bg-gm-orange items-center">
              <Text className="text-xs font-bold text-gm-black">Publish (₦500 Access)</Text>
            </Pressable>
          </View>
        )}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
