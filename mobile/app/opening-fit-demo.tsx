import React from 'react';
import { Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowRight, Music2, Users } from 'lucide-react-native';
import { COLORS } from '@/theme/tokens';

const PERFORMER_IMAGE = require('../assets/opening/tobi-lead-guitar.jpg');

export default function OpeningFitDemoScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isWide = width >= 900;
  const isShortMobile = !isWide && height < 700;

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
            flex: isShortMobile ? 0.42 : 0.5,
            minHeight: 0,
            overflow: 'hidden',
            borderRadius: isWide ? 34 : 0,
            backgroundColor: COLORS.midnightSoft,
          }}
        >
          <Image source={PERFORMER_IMAGE} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(21,26,32,0.22)' }} />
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
            flex: isShortMobile ? 0.58 : 0.5,
            minHeight: 0,
            backgroundColor: COLORS.ivory,
            paddingHorizontal: isWide ? 42 : 24,
            paddingTop: isWide ? 44 : isShortMobile ? 8 : 12,
            paddingBottom: isWide ? 34 : isShortMobile ? 6 : 8,
            justifyContent: 'space-between',
            borderTopLeftRadius: isWide ? 34 : 26,
            borderTopRightRadius: isWide ? 34 : 26,
            marginTop: isWide ? 0 : -22,
            zIndex: 2,
          }}
        >
          <View>
            <Text className="text-xs font-bold uppercase tracking-widest text-gm-coral">
              GIGMASTA · YOUR NEXT STAGE
            </Text>
            <Text
              className="text-gm-text font-extrabold mt-2"
              style={{ fontSize: isWide ? 46 : isShortMobile ? 21 : 24, lineHeight: isWide ? 52 : isShortMobile ? 24 : 27 }}
            >
              Your Talent.{'\n'}Your Stage.{'\n'}Your Next Gig.
            </Text>
            <Text
              className="text-gm-muted mt-2"
              style={{ fontSize: isShortMobile ? 11 : 12, lineHeight: isShortMobile ? 14 : 16 }}
            >
              Discover opportunities, connect with talented musicians and bring unforgettable performances to life.
            </Text>
          </View>

          <View style={{ gap: isShortMobile ? 4 : 6, marginTop: isShortMobile ? 5 : 8 }}>
            <Pressable
              onPress={() => router.push('/(tabs)/discover')}
              className="rounded-2xl bg-gm-orange px-5 py-2.5 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3">
                <Music2 size={18} color={COLORS.white} />
                <Text className="text-sm font-bold text-gm-onPrimary">Explore Gigs</Text>
              </View>
              <ArrowRight size={18} color={COLORS.white} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/discover')}
              className="rounded-2xl bg-gm-teal px-5 py-2.5 flex-row items-center justify-between"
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
                className="flex-1 rounded-2xl bg-gm-midnight px-4 py-2.5 items-center"
              >
                <Text className="text-xs font-bold text-gm-onPrimary">Create Account</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/auth?mode=login')}
                className="flex-1 rounded-2xl border border-gm-border bg-gm-charcoal px-4 py-2.5 items-center"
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
