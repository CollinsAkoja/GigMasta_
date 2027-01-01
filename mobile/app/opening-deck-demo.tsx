import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { BouncingLogoLoader } from '@/components/BouncingLogoLoader';
import { COLORS } from '@/theme/tokens';

const IMAGES = [
  require('../assets/opening/amaka-bass.jpg'),
  require('../assets/opening/tobi-lead-guitar.jpg'),
  require('../assets/opening/chidinma-keys.jpg'),
  require('../assets/opening/emeka-drums.jpg'),
  require('../assets/opening/zainab-sax.jpg'),
];

const ORBIT = [
  { x: 0, y: -118, rotate: '-8deg' },
  { x: 112, y: -34, rotate: '14deg' },
  { x: 68, y: 98, rotate: '24deg' },
  { x: -68, y: 98, rotate: '-24deg' },
  { x: -112, y: -34, rotate: '-14deg' },
];

const FAN = [
  { x: -122, y: 42, rotate: '-24deg', scale: 0.78 },
  { x: -62, y: 18, rotate: '-12deg', scale: 0.88 },
  { x: 0, y: 4, rotate: '0deg', scale: 1 },
  { x: 62, y: 18, rotate: '12deg', scale: 0.88 },
  { x: 122, y: 42, rotate: '24deg', scale: 0.78 },
];

function MusicNote({ opacity, scale }: { opacity: Animated.AnimatedInterpolation<number>; scale: Animated.AnimatedInterpolation<number> }) {
  return (
    <Animated.View style={{ position: 'absolute', opacity, transform: [{ scale }] }}>
      <Svg width={170} height={170} viewBox="0 0 170 170">
        <Path d="M54 115V43l68-19v72" fill="none" stroke={COLORS.champagne} strokeWidth="12" strokeLinecap="round" />
        <Circle cx="35" cy="119" r="21" fill={COLORS.orange} />
        <Circle cx="103" cy="100" r="21" fill={COLORS.coral} />
        <Path d="M54 43l68-19" stroke={COLORS.teal} strokeWidth="12" strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

export default function OpeningDeckDemoScreen() {
  const { width } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const [showLogoCards, setShowLogoCards] = useState(false);
  const isWide = width >= 900;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(450),
      Animated.timing(progress, {
        toValue: 1,
        duration: 1450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(350),
      Animated.timing(progress, {
        toValue: 2,
        duration: 1250,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(300),
      Animated.timing(progress, {
        toValue: 3,
        duration: 1050,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (finished) setShowLogoCards(true);
    });
    return () => animation.stop();
  }, [progress]);

  const noteOpacity = progress.interpolate({ inputRange: [1.65, 2.35, 3], outputRange: [0, 0.45, 1] });
  const noteScale = progress.interpolate({ inputRange: [1.65, 3], outputRange: [0.35, 1.08] });
  const cardOpacity = progress.interpolate({ inputRange: [1.7, 2.65], outputRange: [1, 0] });

  return (
    <SafeAreaView className="flex-1 bg-gm-midnight" edges={['top', 'bottom']}>
      <Pressable
        onPress={() => setShowLogoCards(true)}
        style={{ position: 'absolute', zIndex: 20, top: 24, right: 24, padding: 10 }}
      >
        <Text className="text-xs font-bold text-gm-champagne">Skip deck →</Text>
      </Pressable>

      {showLogoCards ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-xs font-bold tracking-widest text-gm-coral mb-8">MUSIC NOTE → GIGMASTA</Text>
          <BouncingLogoLoader size={isWide ? 420 : 300} />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-xs font-bold tracking-widest text-gm-coral mb-10">DECK IN MOTION</Text>
          <View style={{ width: isWide ? 520 : 320, height: 330, alignItems: 'center', justifyContent: 'center' }}>
            {IMAGES.map((image, index) => {
              const orbit = ORBIT[index];
              const fan = FAN[index];
              const x = progress.interpolate({
                inputRange: [0, 1, 2, 3],
                outputRange: [0, orbit.x, fan.x, fan.x],
              });
              const y = progress.interpolate({
                inputRange: [0, 1, 2, 3],
                outputRange: [0, orbit.y, fan.y, fan.y],
              });
              const rotate = progress.interpolate({
                inputRange: [0, 1, 2, 3],
                outputRange: [`${index * 4 - 8}deg`, orbit.rotate, fan.rotate, fan.rotate],
              });
              const scale = progress.interpolate({
                inputRange: [0, 1, 2, 3],
                outputRange: [0.86, 0.92, fan.scale, fan.scale],
              });
              return (
                <Animated.View
                  key={index}
                  style={{
                    position: 'absolute',
                    width: 128,
                    height: 176,
                    borderRadius: 20,
                    overflow: 'hidden',
                    borderWidth: 2,
                    borderColor: 'rgba(233,214,170,0.55)',
                    opacity: cardOpacity,
                    transform: [{ translateX: x }, { translateY: y }, { rotate }, { scale }],
                    zIndex: index,
                  }}
                >
                  <Image source={image} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                </Animated.View>
              );
            })}
            <MusicNote opacity={noteOpacity} scale={noteScale} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
