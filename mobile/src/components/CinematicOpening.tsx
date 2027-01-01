import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowRight, Music2, Users } from 'lucide-react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { SignalGLogo } from '@/components/SignalGLogo';
import { BouncingLogoLoader } from '@/components/BouncingLogoLoader';
import { COLORS } from '@/theme/tokens';

export type OpeningRole = 'musician' | 'organiser';

interface CinematicOpeningProps {
  onEnter: (role: OpeningRole) => void;
  onAccount: (mode: 'signup' | 'login') => void;
  startAtRole?: boolean;
  onSequenceComplete?: () => void;
}

const OPENING_KEY = 'gigmasta_cinematic_opening_seen';

const MUSICIANS = [
  { name: 'Amaka', role: 'Bass guitarist', color: COLORS.coral, image: require('../../assets/opening/amaka-bass.jpg') },
  { name: 'Tobi', role: 'Lead guitarist', color: COLORS.purple, image: require('../../assets/opening/tobi-lead-guitar.jpg') },
  { name: 'Chidinma', role: 'Keyboardist', color: COLORS.teal, image: require('../../assets/opening/chidinma-keys.jpg') },
  { name: 'Emeka', role: 'Drummer', color: COLORS.orange, image: require('../../assets/opening/emeka-drums.jpg') },
  { name: 'Zainab', role: 'Saxophonist', color: '#C58B2A', image: require('../../assets/opening/zainab-sax.jpg') },
] as const;

function Performer({ image, compact = false }: { image: number; color?: string; compact?: boolean }) {
  const width = compact ? 146 : '100%';
  return (
    <View
      style={{
        width,
        height: compact ? 170 : '100%',
        minHeight: compact ? 170 : 300,
        borderRadius: 0,
        overflow: 'hidden',
      }}
    >
      <Image source={image} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(21,26,32,0.18)' }} />
    </View>
  );
}

function Equaliser() {
  const values = useMemo(() => [18, 34, 52, 28, 64, 42, 76, 36, 58, 24, 46, 20], []);
  const animations = useRef(values.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const loops = animations.map((value, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 55),
          Animated.timing(value, { toValue: 1, duration: 360, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration: 360, useNativeDriver: true }),
        ])
      )
    );
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [animations]);

  return (
    <View className="flex-row items-end justify-center gap-1.5" style={{ height: 90 }}>
      {values.map((height, i) => (
        <Animated.View
          key={i}
          style={{
            width: 7,
            height,
            borderRadius: 999,
            backgroundColor: i % 3 === 0 ? COLORS.coral : i % 3 === 1 ? COLORS.purple : COLORS.teal,
            transform: [{
              scaleY: animations[i].interpolate({ inputRange: [0, 1], outputRange: [0.45, 1.15] }),
            }],
          }}
        />
      ))}
    </View>
  );
}

function InstrumentGlyph({ type }: { type: 'guitar' | 'keys' | 'drums' | 'sax' }) {
  return (
    <Svg width={56} height={56} viewBox="0 0 64 64">
      {type === 'guitar' && (
        <>
          <Circle cx="24" cy="43" r="11" fill="none" stroke={COLORS.champagne} strokeWidth="2.5" />
          <Path d="M31 36l22-22" stroke={COLORS.champagne} strokeWidth="3" strokeLinecap="round" />
          <Rect x="48" y="9" width="11" height="7" rx="2" fill="none" stroke={COLORS.champagne} strokeWidth="2" />
        </>
      )}
      {type === 'keys' && (
        <>
          <Rect x="8" y="18" width="48" height="28" rx="4" fill="none" stroke={COLORS.champagne} strokeWidth="2.5" />
          {[18, 26, 34, 42, 50].map((x) => (
            <Rect key={x} x={x} y="20" width="5" height="24" fill="none" stroke={COLORS.champagne} strokeWidth="1.5" />
          ))}
        </>
      )}
      {type === 'drums' && (
        <>
          <Circle cx="32" cy="34" r="15" fill="none" stroke={COLORS.champagne} strokeWidth="2.5" />
          <Circle cx="32" cy="34" r="8" fill="none" stroke={COLORS.champagne} strokeWidth="1.5" />
          <Path d="M17 49l-5 7M47 49l5 7" stroke={COLORS.champagne} strokeWidth="2.5" />
        </>
      )}
      {type === 'sax' && (
        <>
          <Path d="M31 9c12 3 18 13 14 24-3 8-10 12-17 12-7 0-12-5-12-11 0-5 4-9 9-10" fill="none" stroke={COLORS.champagne} strokeWidth="2.5" />
          <Path d="M31 9v10M16 34l-7 7M45 33l7 7" stroke={COLORS.champagne} strokeWidth="2.5" />
        </>
      )}
    </Svg>
  );
}

function StackedInstrumentCards() {
  const cards = [
    { type: 'guitar' as const, label: 'GUITAR', transform: [{ rotate: '-10deg' }, { translateX: -76 }, { translateY: 18 }] },
    { type: 'keys' as const, label: 'KEYS', transform: [{ rotate: '8deg' }, { translateX: 76 }, { translateY: 22 }] },
    { type: 'drums' as const, label: 'DRUMS', transform: [{ rotate: '-6deg' }, { translateX: -58 }, { translateY: 92 }] },
    { type: 'sax' as const, label: 'SAX', transform: [{ rotate: '7deg' }, { translateX: 58 }, { translateY: 96 }] },
  ];

  return (
    <View style={{ position: 'relative', width: 320, height: 290, alignItems: 'center', justifyContent: 'center' }}>
      {cards.map((card) => (
        <View
          key={card.label}
          style={{
            position: 'absolute',
            width: 132,
            height: 168,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: 'rgba(233,214,170,0.42)',
            backgroundColor: 'rgba(36,43,51,0.72)',
            alignItems: 'center',
            justifyContent: 'center',
            transform: card.transform,
            shadowColor: '#000',
            shadowOpacity: 0.32,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 12 },
          }}
        >
          <InstrumentGlyph type={card.type} />
          <Text className="text-[9px] font-bold tracking-widest text-gm-champagne mt-3">{card.label}</Text>
        </View>
      ))}
    </View>
  );
}

export function CinematicOpening({
  onEnter,
  onAccount,
  startAtRole = false,
  onSequenceComplete,
}: CinematicOpeningProps) {
  const { width } = useWindowDimensions();
  const [stage, setStage] = useState(startAtRole ? 3 : 0);
  const [musicianIndex, setMusicianIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (startAtRole) return;
    if (reduceMotion) {
      if (onSequenceComplete) onSequenceComplete();
      else setStage(3);
      return;
    }
    const timers = [
      setTimeout(() => setStage(1), 3000),
      setTimeout(() => setStage(2), 9000),
      setTimeout(() => {
        if (onSequenceComplete) onSequenceComplete();
        else setStage(3);
      }, 15000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reduceMotion, startAtRole, onSequenceComplete]);

  useEffect(() => {
    if (stage !== 1) return;
    setMusicianIndex(0);
    const timer = setInterval(() => setMusicianIndex((current) => Math.min(4, current + 1)), 1100);
    return () => clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    fade.setValue(0);
    slide.setValue(22);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 420, useNativeDriver: true }),
    ]).start();
  }, [fade, slide, stage]);

  const finish = () => {
    AsyncStorage.setItem(OPENING_KEY, '1').catch(() => {});
  };

  const isWide = width >= 900;

  return (
    <View className="flex-1 bg-gm-midnight" style={{ minHeight: 620 }}>
      <View
        style={{
          position: 'absolute',
          left: -width * 0.18,
          top: -width * 0.18,
          width: width * 0.7,
          height: width * 0.7,
          borderRadius: width,
          backgroundColor: COLORS.stageGlow,
          opacity: 0.12,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: -width * 0.22,
          bottom: -width * 0.22,
          width: width * 0.68,
          height: width * 0.68,
          borderRadius: width,
          backgroundColor: COLORS.teal,
          opacity: 0.08,
        }}
      />

      {stage < 3 && (
        <Pressable
          onPress={() => {
            finish();
            setStage(3);
          }}
          accessibilityRole="button"
          accessibilityLabel="Skip opening"
          style={{ position: 'absolute', zIndex: 20, top: 24, right: 24, padding: 10 }}
        >
          <Text className="text-xs font-bold text-gm-champagne">Skip intro →</Text>
        </Pressable>
      )}

      <Animated.View
        style={{
          flex: 1,
          opacity: fade,
          transform: [{ translateY: slide }],
          paddingHorizontal: isWide ? 48 : 20,
          paddingVertical: 28,
          justifyContent: 'center',
        }}
      >
        {stage === 0 && (
          <View className="items-center" style={{ minHeight: 520, justifyContent: 'center' }}>
            <View className="px-4 py-1.5 rounded-full bg-gm-coral/15 border border-gm-coral/30 mb-7">
              <Text className="text-xs font-bold text-gm-coral">GIGMASTA · WHERE MUSIC MEETS OPPORTUNITY</Text>
            </View>
            <BouncingLogoLoader size={isWide ? 360 : 300} />
            <View className="flex-row gap-3 mt-8">
              {['MUSIC', 'COLLABORATION', 'OPPORTUNITY'].map((item) => (
                <Text key={item} className="text-[10px] font-bold tracking-widest text-gm-champagne">
                  {item}
                </Text>
              ))}
            </View>
          </View>
        )}

        {stage === 1 && (
          <View className="items-center" style={{ flex: 1 }}>
            <View
              style={{
                width: '100%',
                flex: 1,
                overflow: 'hidden',
              }}
            >
              <Performer image={MUSICIANS[musicianIndex].image} />
            </View>
            <View
              className="flex-row gap-1.5"
              style={{ position: 'absolute', bottom: 18, alignSelf: 'center' }}
            >
              {MUSICIANS.map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: i === musicianIndex ? 22 : 7,
                    height: 7,
                    borderRadius: 99,
                    backgroundColor: i === musicianIndex ? COLORS.orange : COLORS.midnightSoft,
                  }}
                />
              ))}
            </View>
          </View>
        )}

        {stage === 2 && (
          <View className="items-center" style={{ flex: 1 }}>
            <Equaliser />
            <View
              style={{
                width: '100%',
                flex: 1,
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {MUSICIANS.map((musician, i) => (
                <View
                  key={musician.name}
                  style={{
                    flex: 1,
                    height: '100%',
                    transform: [{ translateY: i % 2 === 0 ? 12 : 0 }],
                  }}
                >
                  <Performer image={musician.image} compact />
                </View>
              ))}
            </View>
          </View>
        )}

        {stage === 3 && (
          <View style={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}>
            <Text className="text-xs font-bold uppercase tracking-widest text-gm-coral text-center">
              Welcome to GIGMASTA
            </Text>
            <Text className="text-gm-onPrimary font-extrabold text-center mt-3" style={{ fontSize: isWide ? 44 : 34, lineHeight: isWide ? 50 : 40 }}>
              YOUR TALENT. YOUR STAGE. YOUR NEXT GIG.
            </Text>
            <Text className="text-sm text-gm-champagne text-center leading-6 mt-3">
              Where musicians meet opportunities, and great events find their sound.
            </Text>
            <Text className="text-base font-bold text-gm-onPrimary text-center mt-8 mb-4">
              What brings you to GIGMASTA?
            </Text>
            <View style={{ gap: 12 }}>
              <Pressable
                onPress={() => {
                  finish();
                  onEnter('musician');
                }}
                className="rounded-2xl bg-gm-orange px-5 py-4 flex-row items-center justify-between"
              >
                <View className="flex-row items-center gap-3">
                  <Music2 size={20} color={COLORS.white} />
                  <View>
                    <Text className="text-sm font-bold text-gm-onPrimary">I'M A MUSICIAN</Text>
                    <Text className="text-xs text-gm-onPrimary/80 mt-1">
                      Showcase talent, discover gigs and grow your career.
                    </Text>
                  </View>
                </View>
                <ArrowRight size={18} color={COLORS.white} />
              </Pressable>
              <Pressable
                onPress={() => {
                  finish();
                  onEnter('organiser');
                }}
                className="rounded-2xl bg-gm-teal px-5 py-4 flex-row items-center justify-between"
              >
                <View className="flex-row items-center gap-3">
                  <Users size={20} color={COLORS.white} />
                  <View>
                    <Text className="text-sm font-bold text-gm-onPrimary">I'M AN EVENT ORGANISER</Text>
                    <Text className="text-xs text-gm-onPrimary/80 mt-1">
                      Find musicians, create gigs and bring events to life.
                    </Text>
                  </View>
                </View>
                <ArrowRight size={18} color={COLORS.white} />
              </Pressable>
              <View className="flex-row gap-2.5 mt-1">
                <Pressable
                  onPress={() => {
                    finish();
                    onAccount('signup');
                  }}
                  className="flex-1 rounded-2xl bg-gm-charcoal border border-gm-champagne/40 px-4 py-3.5 items-center"
                >
                  <Text className="text-sm font-bold text-gm-text">Create an Account</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    finish();
                    onAccount('login');
                  }}
                  className="flex-1 rounded-2xl border border-gm-champagne/40 px-4 py-3.5 items-center"
                >
                  <Text className="text-sm font-bold text-gm-champagne">Sign In</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}
