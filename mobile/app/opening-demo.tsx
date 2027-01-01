import React, { useCallback, useState } from 'react';
import { Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowRight, Music2, Users } from 'lucide-react-native';
import { COLORS } from '@/theme/tokens';
import { OpeningDeckSequence } from '@/components/OpeningDeckSequence';
import { useAppStore } from '@/store/useAppStore';

const PERFORMER_IMAGE = require('../assets/opening/tobi-lead-guitar.jpg');

export default function OpeningDemoScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const setRole = useAppStore((state) => state.setRole);
  const [showCinematic, setShowCinematic] = useState(true);
  const isWide = width >= 900;
  const isCompact = width < 300;

  const enter = useCallback(
    (role: 'musician' | 'organiser') => {
      setRole(role);
      router.replace('/(tabs)/discover');
    },
    [router, setRole]
  );

  if (showCinematic) {
    return (
      <OpeningDeckSequence
        onEnter={enter}
        onAccount={(mode) => router.push(`/auth?mode=${mode}`)}
        onSequenceComplete={() => setShowCinematic(false)}
      />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gm-midnight" edges={['top', 'bottom']}>
      <View
        style={{
          flex: 1,
          width: '100%',
          maxWidth: isWide ? 1180 : 520,
          alignSelf: 'center',
          flexDirection: isWide ? 'row' : 'column',
          padding: isWide ? 28 : 0,
          gap: isWide ? 28 : 0,
        }}
      >
        <View
          style={{
            flex: isWide ? 1.08 : isCompact ? 0.42 : 0.5,
            minHeight: isWide ? undefined : 0,
            overflow: 'hidden',
            borderRadius: isWide ? 34 : 0,
            backgroundColor: COLORS.midnightSoft,
          }}
        >
          <Image
            source={PERFORMER_IMAGE}
            resizeMode="cover"
            style={{ width: '100%', height: '100%' }}
          />
          <View
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(21,26,32,0.22)',
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: 18,
              right: 18,
              bottom: 18,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View className="px-3 py-1.5 rounded-full bg-gm-midnight/80 border border-gm-champagne/40">
              <Text className="text-xs font-bold text-gm-champagne">LIVE · AFRICA · STAGE</Text>
            </View>
            <View className="flex-row gap-1.5">
              {[0, 1, 2].map((index) => (
                <View
                  key={index}
                  style={{
                    width: index === 0 ? 22 : 7,
                    height: 7,
                    borderRadius: 99,
                    backgroundColor: index === 0 ? COLORS.orange : 'rgba(255,255,255,0.55)',
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        <View
          style={{
            flex: isWide ? 0.92 : isCompact ? 0.58 : 0.5,
            backgroundColor: COLORS.ivory,
            paddingHorizontal: isWide ? 42 : isCompact ? 14 : 24,
            paddingTop: isWide ? 44 : isCompact ? 8 : 22,
            paddingBottom: isWide ? 34 : isCompact ? 4 : 18,
            justifyContent: 'space-between',
            borderTopLeftRadius: isWide ? 34 : 26,
            borderTopRightRadius: isWide ? 34 : 26,
            marginTop: isWide ? 0 : isCompact ? -14 : -22,
            zIndex: 2,
          }}
        >
          <View>
            <Text className="text-xs font-bold uppercase tracking-widest text-gm-coral">
              GIGMASTA · YOUR NEXT STAGE
            </Text>
            <Text
              className="text-gm-text font-extrabold mt-2"
              style={{ fontSize: isWide ? 46 : isCompact ? 18 : 31, lineHeight: isWide ? 52 : isCompact ? 20 : 36 }}
            >
              Your Talent.{'\n'}Your Stage.{'\n'}Your Next Gig.
            </Text>
            <Text
              className="text-sm text-gm-muted leading-5 mt-2"
              numberOfLines={isCompact ? 2 : undefined}
              style={isCompact ? { fontSize: 11, lineHeight: 15 } : undefined}
            >
              Discover opportunities, connect with talented musicians and bring unforgettable performances to life.
            </Text>
          </View>

          <View style={{ gap: isCompact ? 5 : 9, marginTop: isCompact ? 7 : 16 }}>
            <Pressable
              onPress={() => router.push('/(tabs)/discover')}
              className={`rounded-2xl bg-gm-orange px-5 flex-row items-center justify-between ${isCompact ? 'py-1.5' : 'py-3.5'}`}
              accessibilityRole="button"
              accessibilityLabel="Explore Gigs"
            >
              <View className="flex-row items-center gap-3">
                <Music2 size={18} color={COLORS.white} />
                <Text className="text-sm font-bold text-gm-onPrimary">Explore Gigs</Text>
              </View>
              <ArrowRight size={18} color={COLORS.white} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/discover')}
              className={`rounded-2xl bg-gm-teal px-5 flex-row items-center justify-between ${isCompact ? 'py-1.5' : 'py-3.5'}`}
              accessibilityRole="button"
              accessibilityLabel="Hire Musicians"
            >
              <View className="flex-row items-center gap-3">
                <Users size={18} color={COLORS.white} />
                <Text className="text-sm font-bold text-gm-onPrimary">Hire Musicians</Text>
              </View>
              <ArrowRight size={18} color={COLORS.white} />
            </Pressable>
            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => router.push('/auth?mode=signup')}
                className={`flex-1 rounded-2xl bg-gm-midnight px-4 items-center ${isCompact ? 'py-1.5' : 'py-3'}`}
              >
                <Text className="text-xs font-bold text-gm-onPrimary" numberOfLines={1}>Create Account</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/auth?mode=login')}
                className={`flex-1 rounded-2xl border border-gm-border bg-gm-charcoal px-4 items-center ${isCompact ? 'py-1.5' : 'py-3'}`}
              >
                <Text className="text-xs font-bold text-gm-text">Sign In</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
