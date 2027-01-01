import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SignalGLogo } from '@/components/SignalGLogo';

type Range = [number, number];

export function BouncingLogoLoader({
  size = 300,
  showTitle = true,
}: {
  size?: number;
  showTitle?: boolean;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslate = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.out(Easing.back(1.6)),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    Animated.parallel([
    Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 700,
        delay: 350,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: true,
      }),
      Animated.timing(titleTranslate, {
        toValue: 0,
        duration: 700,
        delay: 350,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: true,
      }),
    ]).start();
    return () => animation.stop();
  }, [pulse]);

  const cardStyle = (x: Range, y: Range, rotation: [string, string], scale: Range) => ({
    transform: [
      { translateX: pulse.interpolate({ inputRange: [0, 1], outputRange: x }) },
      { translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: y }) },
      { rotate: pulse.interpolate({ inputRange: [0, 1], outputRange: rotation }) },
      { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: scale }) },
    ],
  });

  const cardSize = size * 0.4;

  return (
    <View style={[styles.container, { width: size, height: size * 0.78 }]}>
      <Animated.View
        style={[
          styles.card,
          { width: cardSize, height: cardSize, backgroundColor: '#F3C6B2', zIndex: 1, opacity: 1 },
          cardStyle([-48, -66], [10, 14], ['-26deg', '-34deg'], [0.84, 0.88]),
        ]}
      />
      <Animated.View
        style={[
          styles.card,
          { width: cardSize, height: cardSize, backgroundColor: '#F3C6B2', zIndex: 1, opacity: 1 },
          cardStyle([48, 66], [10, 14], ['26deg', '34deg'], [0.84, 0.88]),
        ]}
      />
      <Animated.View
        style={[
          styles.card,
          { width: cardSize, height: cardSize, backgroundColor: '#151A20', zIndex: 2, opacity: 1 },
          cardStyle([-28, -40], [-4, -8], ['-13deg', '-18deg'], [0.92, 0.95]),
        ]}
      />
      <Animated.View
        style={[
          styles.card,
          { width: cardSize, height: cardSize, backgroundColor: '#C24600', zIndex: 2, opacity: 1 },
          cardStyle([28, 40], [-4, -8], ['13deg', '18deg'], [0.92, 0.95]),
        ]}
      />
      <Animated.View
        style={[
          styles.card,
          styles.frontCard,
          { width: cardSize, height: cardSize },
          cardStyle([0, 0], [0, -6], ['0deg', '0deg'], [1, 1.06]),
        ]}
      >
        <SignalGLogo size={cardSize * 0.58} />
      </Animated.View>
      {showTitle && (
        <Animated.View
          style={{
            position: 'absolute',
            top: size * 0.64,
            opacity: titleOpacity,
            transform: [{ translateY: titleTranslate }],
          }}
        >
          <Text style={styles.brandTitle}>
            <Text style={styles.gig}>GiG</Text>
            <Text style={styles.masta}>Masta</Text>
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    position: 'absolute',
    borderRadius: 28,
  },
  frontCard: {
    backgroundColor: '#FFFDFC',
    zIndex: 3,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  brandTitle: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.8,
    color: '#FFFDFC',
    textShadowColor: '#F0B44C',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  gig: {
    color: '#0B0B0B',
  },
  masta: {
    color: '#FF5500',
  },
});
