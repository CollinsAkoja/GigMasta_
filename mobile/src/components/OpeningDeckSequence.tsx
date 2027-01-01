import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BouncingLogoLoader } from '@/components/BouncingLogoLoader';
import { COLORS } from '@/theme/tokens';

export type OpeningRole = 'musician' | 'organiser';

interface OpeningDeckSequenceProps {
  onEnter: (role: OpeningRole) => void;
  onAccount: (mode: 'signup' | 'login') => void;
  onSequenceComplete: () => void;
}

const IMAGES = [
  require('../../assets/opening/amaka-bass.jpg'),
  require('../../assets/opening/tobi-lead-guitar.jpg'),
  require('../../assets/opening/chidinma-keys.jpg'),
  require('../../assets/opening/emeka-drums.jpg'),
  require('../../assets/opening/zainab-sax.jpg'),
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

export function OpeningDeckSequence({
  onEnter,
  onAccount,
  onSequenceComplete,
}: OpeningDeckSequenceProps) {
  const { width } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const [showLogoCards, setShowLogoCards] = useState(false);
  const isWide = width >= 900;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(450),
      Animated.timing(progress, { toValue: 1, duration: 1450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(350),
      Animated.timing(progress, { toValue: 2, duration: 1250, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.delay(300),
      Animated.timing(progress, { toValue: 3, duration: 1050, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]);
    animation.start(({ finished }) => {
      if (finished) setShowLogoCards(true);
    });
    return () => animation.stop();
  }, [progress]);

  useEffect(() => {
    if (showLogoCards) {
      const timer = setTimeout(onSequenceComplete, 4200);
      return () => clearTimeout(timer);
    }
  }, [onAccount, onEnter, onSequenceComplete, showLogoCards]);

  const cardOpacity = progress.interpolate({ inputRange: [1.7, 2.65], outputRange: [1, 0] });

  return (
    <SafeAreaView className="flex-1 bg-gm-midnight" edges={['top', 'bottom']}>
      {showLogoCards ? (
        <View className="flex-1 items-center justify-center">
          <BouncingLogoLoader size={isWide ? 420 : 300} showTitle />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center">
          <View style={{ width: isWide ? 520 : 320, height: 330, alignItems: 'center', justifyContent: 'center' }}>
            {IMAGES.map((image, index) => {
              const orbit = ORBIT[index];
              const fan = FAN[index];
              const x = progress.interpolate({ inputRange: [0, 1, 2, 3], outputRange: [0, orbit.x, fan.x, fan.x] });
              const y = progress.interpolate({ inputRange: [0, 1, 2, 3], outputRange: [0, orbit.y, fan.y, fan.y] });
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
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
