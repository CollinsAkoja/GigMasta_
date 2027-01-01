import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, ScrollView, TextInput, Pressable, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, MapPin, Search, Star } from 'lucide-react-native';
import { SignalGLogo } from '@/components/SignalGLogo';
import { ScreenShell } from '@/components/ScreenShell';
import { useAppStore } from '@/store/useAppStore';
import { ABUJA_AREAS, SEED_TALENT } from '@/data/seed';
import { COLORS, formatNaira } from '@/theme/tokens';

export default function DiscoverScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const insets = useSafeAreaInsets();
  const bottomNavigationClearance = 74 + insets.bottom + 28;
  const { role, setRole, gigs, selectedArea, setSelectedArea, notifications } = useAppStore();
  const hasUnreadAlerts = notifications.some((n) => n.unread);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const notificationPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!hasUnreadAlerts) return;

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(notificationPulse, {
          toValue: 1.12,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(notificationPulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [hasUnreadAlerts, notificationPulse]);

  const isMusician = role === 'musician';
  const filters = isMusician
    ? ['All', 'Wedding', 'Church Service', 'Corporate']
    : ['All', 'Drummer', 'Vocalist', 'Saxophonist'];

  const filteredGigs = gigs.filter((g) => {
    const matchArea = selectedArea === 'All Abuja (FCT)' || g.area === selectedArea;
    const matchFilter = filter === 'All' || g.category === filter;
    const q = query.trim().toLowerCase();
    const matchQ = !q || g.title.toLowerCase().includes(q) || g.area.toLowerCase().includes(q);
    return matchArea && matchFilter && matchQ;
  });

  const filteredTalent = SEED_TALENT.filter((t) => {
    const matchArea = selectedArea === 'All Abuja (FCT)' || t.area === selectedArea;
    const matchFilter =
      filter === 'All' || t.skills.some((s) => s.toLowerCase().includes(filter.toLowerCase()));
    const q = query.trim().toLowerCase();
    const matchQ = !q || t.name.toLowerCase().includes(q) || t.area.toLowerCase().includes(q);
    return matchArea && matchFilter && matchQ;
  });

  return (
    <SafeAreaView className="flex-1 bg-gm-black" edges={['top']}>
      <View
        className="bg-gm-black"
        style={{
          paddingHorizontal: 18,
          paddingTop: 8,
          paddingBottom: 10,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5" style={{ flexShrink: 1, minWidth: 0 }}>
            <SignalGLogo size={32} />
          </View>
          <View className="flex-row items-center gap-2" style={{ flexShrink: 0 }}>
            <Pressable
              onPress={() => router.push('/notifications' as any)}
              accessibilityLabel="Notifications"
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: COLORS.charcoal,
                borderWidth: 1,
                borderColor: COLORS.border,
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <Animated.View style={{ transform: [{ scale: notificationPulse }] }}>
                <Bell size={20} color={COLORS.text} strokeWidth={2.2} />
              </Animated.View>
              {hasUnreadAlerts && (
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: COLORS.orange,
                    borderWidth: 2,
                    borderColor: COLORS.charcoal,
                    position: 'absolute',
                    top: 6,
                    right: 6,
                  }}
                />
              )}
            </Pressable>
            <Pressable
              onPress={() => setRole(isMusician ? 'organiser' : 'musician')}
              className="px-3.5 py-2 rounded-full bg-gm-charcoal border border-gm-border"
            >
              <Text className="text-xs font-bold text-gm-orange">
                {isMusician ? 'Musician View ⇄' : 'Organiser View ⇄'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: bottomNavigationClearance, paddingTop: 8 }}
        style={{ width: '100%' }}
      >
        <ScreenShell maxWidth={960} style={{ paddingHorizontal: 18, gap: 16 }}>
          {/* Hero Banner */}
          <View className="rounded-3xl p-5 bg-gm-charcoal border border-gm-purple/40 flex-row items-center justify-between gap-4 flex-wrap">
            <View className="flex-1 min-w-[210px]">
              <Text className="text-xs font-bold tracking-wider text-gm-purpleSoft uppercase">
                {isMusician ? 'Abuja Gig Feed' : 'Abuja Talent Desk'}
              </Text>
              <Text className="text-2xl font-extrabold text-gm-text mt-1">
                {isMusician ? `${filteredGigs.length} open gigs near you` : `${filteredTalent.length} vetted pros available`}
              </Text>
              <Text className="text-sm text-gm-muted mt-1">
                {isMusician
                  ? 'Confirmed event pins and transparent 10% fees.'
                  : 'Hire drummers, vocalists, keys & full live bands.'}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/center')}
              className="px-5 py-3 rounded-2xl bg-gm-orange"
            >
              <Text className="text-sm font-bold text-gm-black">
                {isMusician ? 'Set Availability' : '+ Post a Gig'}
              </Text>
            </Pressable>
          </View>

          {/* Search & Location */}
          <View className="gap-3">
            <View className="flex-row items-center gap-2.5 px-4 py-3 rounded-2xl bg-gm-charcoal border border-gm-border">
              <Search size={18} color={COLORS.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                accessibilityLabel={isMusician ? 'Search gigs, areas, or genres' : 'Search musicians, skills, or areas'}
                placeholder={isMusician ? 'Search gigs, areas, genres...' : 'Search drummer, vocalist, Kubwa...'}
                placeholderTextColor={COLORS.muted}
                className="flex-1 text-sm text-gm-text"
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ width: '100%' }}
              contentContainerStyle={{ gap: 8, paddingRight: 18 }}
            >
              {ABUJA_AREAS.slice(0, 7).map((area) => {
                const active = selectedArea === area;
                return (
                  <Pressable
                    key={area}
                    onPress={() => setSelectedArea(area)}
                    className={`flex-row items-center gap-1.5 px-3.5 py-2 rounded-full border ${
                      active ? 'bg-gm-purple border-gm-purple' : 'bg-gm-charcoal border-gm-border'
                    }`}
                  >
                    <MapPin size={13} color={active ? COLORS.white : COLORS.orange} />
                    <Text className={`text-xs font-semibold ${active ? 'text-gm-text' : 'text-gm-muted'}`}>
                      {area === 'All Abuja (FCT)' ? 'All Abuja' : area}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ width: '100%' }}
              contentContainerStyle={{ gap: 8, paddingRight: 18 }}
            >
              {filters.map((f) => {
                const active = filter === f;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full border ${
                      active ? 'bg-gm-orange border-gm-orange' : 'bg-gm-charcoal border-gm-border'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${active ? 'text-gm-black' : 'text-gm-muted'}`}>
                      {f}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Responsive Card Grid (1 col mobile, 2 cols tablet/desktop) */}
          <View className="flex-row flex-wrap justify-between" style={{ gap: 14 }}>
            {isMusician
              ? filteredGigs.map((g) => (
                  <Pressable
                    key={g.id}
                    onPress={() => router.push(`/gig/${g.id}`)}
                    style={{ width: isWide ? '48.8%' : '100%' }}
                    className="rounded-3xl p-5 bg-gm-charcoal border border-gm-border justify-between gap-3 active:opacity-90"
                  >
                    <View className="gap-3">
                      <View className="flex-row items-center justify-between">
                        <View className="px-2.5 py-1 rounded-full bg-gm-purple/20">
                          <Text className="text-xs font-semibold text-gm-purpleSoft">{g.category}</Text>
                        </View>
                        <Text className={`text-xs font-bold ${g.applied ? 'text-gm-success' : 'text-gm-orange'}`}>
                          {g.applied ? 'Applied ✓' : `${g.matchScore}% Match`}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-base font-bold text-gm-text leading-6">{g.title}</Text>
                        <Text className="text-xs text-gm-muted mt-1">
                          {g.organiser} · {g.area}, Abuja
                        </Text>
                      </View>
                      <View className="flex-row flex-wrap gap-1.5">
                        {g.positions.map((p) => (
                          <View key={p.role} className="px-2.5 py-1 rounded-lg bg-gm-surface border border-gm-border">
                            <Text className="text-xs text-gm-text font-medium">
                              {p.needed}× {p.role}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                    <View className="flex-row items-center justify-between pt-3 border-t border-gm-border">
                      <View>
                        <Text className="text-xs text-gm-muted">{g.date}</Text>
                        <Text className="text-base font-extrabold text-gm-text mt-0.5">
                          {formatNaira(g.budget)}
                        </Text>
                      </View>
                      <View className={`px-4 py-2.5 rounded-xl ${g.applied ? 'bg-gm-surface' : 'bg-gm-orange'}`}>
                        <Text className={`text-xs font-bold ${g.applied ? 'text-gm-success' : 'text-gm-black'}`}>
                          {g.applied ? 'View Status' : 'Apply'}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))
              : filteredTalent.map((t) => (
                  <View
                    key={t.id}
                    style={{ width: isWide ? '48.8%' : '100%' }}
                    className="rounded-3xl p-5 bg-gm-charcoal border border-gm-border justify-between gap-3"
                  >
                    <View className="gap-3">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-3">
                          <View className="w-12 h-12 rounded-2xl bg-gm-purple items-center justify-center">
                            <Text className="text-sm font-bold text-gm-text">{t.initials}</Text>
                          </View>
                          <View>
                            <Text className="text-base font-bold text-gm-text">{t.name}</Text>
                            <Text className="text-xs text-gm-muted">
                              {t.area} · {t.gigsDone} gigs
                            </Text>
                          </View>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Star size={14} color={COLORS.orange} fill={COLORS.orange} />
                          <Text className="text-xs font-bold text-gm-orange">{t.rating}</Text>
                        </View>
                      </View>
                      <View className="flex-row flex-wrap gap-1.5">
                        {t.skills.map((s) => (
                          <View key={s} className="px-2.5 py-1 rounded-md bg-gm-purple/20">
                            <Text className="text-xs text-gm-purpleSoft font-medium">{s}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                    <View className="flex-row items-center justify-between pt-3 border-t border-gm-border">
                      <Text className="text-xs text-gm-success font-medium">● {t.availability}</Text>
                      <Text className="text-sm font-extrabold text-gm-text">from {formatNaira(t.rate)}</Text>
                    </View>
                  </View>
                ))}
          </View>
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
