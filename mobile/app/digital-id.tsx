import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SignalGLogo } from '@/components/SignalGLogo';
import { useAppStore } from '@/store/useAppStore';

export default function DigitalIdScreen() {
  const router = useRouter();
  const skills = useAppStore((s) => s.skills);

  return (
    <SafeAreaView className="flex-1 bg-gm-black px-6 justify-center items-center gap-5">
      <View style={{ width: '100%', maxWidth: 380, gap: 18 }}>
      <View className="rounded-3xl p-6 bg-white items-center gap-3">
        <View className="w-full flex-row items-center justify-between">
          <View className="flex-row items-center gap-1.5">
            <SignalGLogo size={24} />
            <Text className="text-xs font-extrabold tracking-wider text-gm-black">GIGMASTA ID</Text>
          </View>
          <Text className="text-xs font-bold text-green-700">ACTIVE</Text>
        </View>

        <Text className="text-xl font-extrabold text-gm-black mt-2">Tobi "Sticks"</Text>
        <Text className="text-xs text-neutral-600">Tobi Okafor · Kubwa, FCT Abuja</Text>
        <Text className="text-xs font-mono font-bold text-gm-purple">GM-NG-00482</Text>

        <View className="w-44 h-44 rounded-2xl border-2 border-neutral-200 items-center justify-center my-2 px-3">
          <Text className="text-xs font-mono text-neutral-500 text-center">
            QR Code Preview{'\n'}GM-NG-00482
          </Text>
        </View>

        <Text className="text-xs font-semibold text-neutral-700 text-center">
          {skills.map((s) => s.name.split(' ')[0]).join(' · ')}
        </Text>
      </View>

      <Pressable onPress={() => router.back()} className="py-3.5 rounded-2xl bg-gm-purple items-center">
        <Text className="text-sm font-bold text-gm-text">Done</Text>
      </Pressable>
      </View>
    </SafeAreaView>
  );
}
