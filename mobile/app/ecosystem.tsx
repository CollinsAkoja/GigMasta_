import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';
import { useR3Store } from '@/store/useR3Store';
import { formatNaira } from '@/theme/tokens';

type EcoTab = 'bands' | 'studios' | 'gear' | 'lessons';

export default function EcosystemScreen() {
  const router = useRouter();
  const { bands, studios, gear, lessons, requestBand, bookStudio, enquireGear, bookLesson } =
    useR3Store();
  const [tab, setTab] = useState<EcoTab>('bands');

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }}>
        <ScreenShell maxWidth={780} style={{ paddingHorizontal: 18, gap: 14 }}>
          <View className="flex-row items-center justify-between pt-2">
            <View>
              <Text className="text-xs font-bold text-gm-orange">RELEASE 3–4 · SEC. 19</Text>
              <Text className="text-xl font-bold text-gm-text">GIGMASTA Ecosystem</Text>
            </View>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
              className="px-3.5 py-2 rounded-xl bg-gm-surface border border-gm-border"
            >
              <Text className="text-xs font-semibold text-gm-text">Back</Text>
            </Pressable>
          </View>

          <View className="flex-row p-1 rounded-2xl bg-gm-charcoal border border-gm-border gap-1">
            {(
              [
                ['bands', 'Bands'],
                ['studios', 'Studios'],
                ['gear', 'Gear'],
                ['lessons', 'Lessons'],
              ] as const
            ).map(([k, lbl]) => (
              <Pressable
                key={k}
                onPress={() => setTab(k)}
                className={`flex-1 py-2.5 rounded-xl items-center ${tab === k ? 'bg-gm-purple' : ''}`}
              >
                <Text className={`text-xs font-bold ${tab === k ? 'text-gm-text' : 'text-gm-muted'}`}>
                  {lbl}
                </Text>
              </Pressable>
            ))}
          </View>

          {tab === 'bands' &&
            bands.map((b) => (
              <View key={b.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-3">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gm-text">{b.name}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">
                      {b.area}, Abuja · {b.genres}
                    </Text>
                  </View>
                  <Text className="text-xs font-bold text-gm-orange">★ {b.rating}</Text>
                </View>
                <View className="flex-row flex-wrap gap-1.5">
                  {b.members.map((m) => (
                    <View key={m} className="px-2.5 py-1 rounded-lg bg-gm-surface border border-gm-border">
                      <Text className="text-xs text-gm-text">{m}</Text>
                    </View>
                  ))}
                </View>
                <View className="flex-row items-center justify-between pt-2 border-t border-gm-border">
                  <Text className="text-sm font-extrabold text-gm-text">{formatNaira(b.rateNgn)} / event</Text>
                  <Pressable
                    disabled={b.requested}
                    onPress={() => requestBand(b.id)}
                    className={`px-4 py-2 rounded-xl ${b.requested ? 'bg-gm-success/20' : 'bg-gm-orange'}`}
                  >
                    <Text className={`text-xs font-bold ${b.requested ? 'text-gm-success' : 'text-gm-black'}`}>
                      {b.requested ? 'Requested ✓' : 'Book Full Band'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}

          {tab === 'studios' &&
            studios.map((st) => (
              <View key={st.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gm-text">{st.name}</Text>
                    <Text className="text-xs text-gm-purpleSoft mt-0.5">
                      {st.studioType} · {st.area}
                    </Text>
                  </View>
                </View>
                <Text className="text-xs text-gm-muted">{st.equipment}</Text>
                <View className="flex-row items-center justify-between pt-2 border-t border-gm-border">
                  <Text className="text-sm font-extrabold text-gm-text">{formatNaira(st.hourlyRateNgn)} / hr</Text>
                  <Pressable
                    disabled={st.booked}
                    onPress={() => bookStudio(st.id)}
                    className={`px-4 py-2 rounded-xl ${st.booked ? 'bg-gm-success/20' : 'bg-gm-purple'}`}
                  >
                    <Text className={`text-xs font-bold ${st.booked ? 'text-gm-success' : 'text-gm-text'}`}>
                      {st.booked ? 'Slot Held ✓' : 'Request Session'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}

          {tab === 'gear' &&
            gear.map((g) => (
              <View key={g.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gm-text">{g.title}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">
                      {g.category} · {g.condition} · {g.area}
                    </Text>
                  </View>
                  <View className="px-2.5 py-0.5 rounded-full bg-gm-purple/20">
                    <Text className="text-xs text-gm-purpleSoft font-semibold">{g.listingType}</Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-between pt-2 border-t border-gm-border">
                  <Text className="text-sm font-extrabold text-gm-text">
                    {formatNaira(g.priceNgn)}
                    {g.listingType === 'For Rent' ? ' / day' : ''}
                  </Text>
                  <Pressable
                    disabled={g.enquired}
                    onPress={() => enquireGear(g.id)}
                    className={`px-4 py-2 rounded-xl ${g.enquired ? 'bg-gm-success/20' : 'bg-gm-orange'}`}
                  >
                    <Text className={`text-xs font-bold ${g.enquired ? 'text-gm-success' : 'text-gm-black'}`}>
                      {g.enquired ? 'Enquired ✓' : 'Enquire'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}

          {tab === 'lessons' &&
            lessons.map((l) => (
              <View key={l.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gm-text">{l.title}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">
                      {l.tutor} · {l.instrument} · {l.level} · {l.format}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-between pt-2 border-t border-gm-border">
                  <Text className="text-sm font-extrabold text-gm-text">{formatNaira(l.priceNgn)} / session</Text>
                  <Pressable
                    disabled={l.booked}
                    onPress={() => bookLesson(l.id)}
                    className={`px-4 py-2 rounded-xl ${l.booked ? 'bg-gm-success/20' : 'bg-gm-purple'}`}
                  >
                    <Text className={`text-xs font-bold ${l.booked ? 'text-gm-success' : 'text-gm-text'}`}>
                      {l.booked ? 'Booked ✓' : 'Book Lesson'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
