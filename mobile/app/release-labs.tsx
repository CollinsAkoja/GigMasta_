import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';

type LabTab = 'live' | 'plugins' | 'coordinators';

const LIVE_ROOMS = [
  { id: 'lr1', title: 'Abuja Gospel Night', host: 'Zion Praise Ensemble', listeners: 128, live: true },
  { id: 'lr2', title: 'Afrobeats Production Room', host: 'Tobi Beats', listeners: 84, live: true },
];

const PLUGINS = [
  { id: 'pl1', title: 'Abuja Afro Drum Suite', developer: 'GIGMASTA Labs', price: '₦18,000', verified: true },
  { id: 'pl2', title: 'Gospel Keys Preset Pack', developer: 'Naya Sounds', price: '₦12,500', verified: true },
];

const STATES = ['Abuja FCT', 'Lagos', 'Kano', 'Rivers', 'Anambra'];

export default function ReleaseLabsScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<LabTab>('live');

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }}>
        <ScreenShell maxWidth={780} style={{ paddingHorizontal: 18, gap: 14 }}>
          <View className="flex-row items-center justify-between pt-2">
            <View>
              <Text className="text-xs font-bold text-gm-orange">RELEASE 2.5–3 · FEATURE LAB</Text>
              <Text className="text-xl font-bold text-gm-text">Later Release Preview</Text>
            </View>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
              className="px-3.5 py-2 rounded-xl bg-gm-surface border border-gm-border"
            >
              <Text className="text-xs font-semibold text-gm-text">Back</Text>
            </Pressable>
          </View>

          <View className="flex-row p-1 rounded-2xl bg-gm-charcoal border border-gm-border gap-1">
            {([
              ['live', 'Live'],
              ['plugins', 'Plugins'],
              ['coordinators', 'Coordinators'],
            ] as const).map(([key, label]) => (
              <Pressable
                key={key}
                onPress={() => setTab(key)}
                className={`flex-1 py-2.5 rounded-xl items-center ${tab === key ? 'bg-gm-purple' : ''}`}
              >
                <Text className={`text-xs font-bold ${tab === key ? 'text-gm-text' : 'text-gm-muted'}`}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          {tab === 'live' &&
            LIVE_ROOMS.map((room) => (
              <View key={room.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-3">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gm-text">{room.title}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">Hosted by {room.host}</Text>
                  </View>
                  <View className="px-2.5 py-1 rounded-full bg-gm-success/20">
                    <Text className="text-xs font-bold text-gm-success">● LIVE · {room.listeners}</Text>
                  </View>
                </View>
                <Text className="text-xs text-gm-muted">
                  Preview only. Production live rooms require low-latency audio, moderation, takedown controls,
                  and usage-cost limits.
                </Text>
                <Pressable
                  onPress={() => Alert.alert('Live Room Preview', 'Join controls will activate after audio infrastructure is provisioned.')}
                  className="py-2.5 rounded-xl bg-gm-orange items-center"
                >
                  <Text className="text-xs font-bold text-gm-black">Preview Join</Text>
                </Pressable>
              </View>
            ))}

          {tab === 'plugins' &&
            PLUGINS.map((plugin) => (
              <View key={plugin.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-3">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gm-text">{plugin.title}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">By {plugin.developer}</Text>
                  </View>
                  <Text className="text-sm font-extrabold text-gm-orange">{plugin.price}</Text>
                </View>
                <Text className="text-xs text-gm-success">✓ Developer identity verified</Text>
                <Text className="text-xs text-gm-muted">
                  Preview only. Archive scanning, signing, version updates, refund rules, and malware controls
                  are mandatory before sales.
                </Text>
                <Pressable
                  onPress={() => Alert.alert('Plugin Preview', 'Download and purchase controls remain disabled until release security checks pass.')}
                  className="py-2.5 rounded-xl bg-gm-purple items-center"
                >
                  <Text className="text-xs font-bold text-gm-text">View Security Requirements</Text>
                </Pressable>
              </View>
            ))}

          {tab === 'coordinators' &&
            STATES.map((state) => (
              <View
                key={state}
                className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border flex-row items-center justify-between"
              >
                <View>
                  <Text className="text-sm font-bold text-gm-text">{state}</Text>
                  <Text className="text-xs text-gm-muted">Coordinator coverage preview</Text>
                </View>
                <Text className="text-xs font-semibold text-gm-purpleSoft">R3 rollout</Text>
              </View>
            ))}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
