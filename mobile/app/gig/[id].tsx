import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenShell } from '@/components/ScreenShell';
import { RideOptionsSheet } from '@/components/RideOptionsSheet';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, formatNaira } from '@/theme/tokens';

export default function GigDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { gigs, applyToGig } = useAppStore();
  const gig = gigs.find((g) => g.id === id);
  const [selectedRole, setSelectedRole] = useState(gig?.positions[0]?.role ?? 'Drummer');
  const [fee, setFee] = useState(String(gig?.budget ?? 85000));
  const [rideSheetOpen, setRideSheetOpen] = useState(false);

  if (!gig) {
    return (
      <SafeAreaView className="flex-1 bg-gm-black items-center justify-center">
        <Text className="text-gm-text">Gig not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 36, paddingTop: 12 }}>
        <ScreenShell maxWidth={680} style={{ paddingHorizontal: 18, gap: 14 }}>
        <View className="flex-row items-center justify-between pt-3">
          <Text className="text-xs font-semibold text-gm-purpleSoft">{gig.category}</Text>
          <Pressable onPress={() => router.back()} className="px-3 py-1 rounded-lg bg-gm-surface">
            <Text className="text-xs text-gm-text font-semibold">Close</Text>
          </Pressable>
        </View>

        <View>
          <Text className="text-lg font-bold text-gm-text">{gig.title}</Text>
          <Text className="text-xs text-gm-muted mt-0.5">
            {gig.organiser} · {gig.date} · {gig.time}
          </Text>
        </View>

        <Text className="text-xs text-gm-text leading-5">{gig.description}</Text>

        <View className="rounded-2xl bg-gm-charcoal border border-gm-border overflow-hidden">
          {gig.venue.photoUrl && (
            <Image
              source={{ uri: gig.venue.photoUrl }}
              resizeMode="cover"
              style={{ width: '100%', height: 180 }}
              accessibilityLabel={`Photo of ${gig.venue.name}`}
            />
          )}
          <View className="p-3.5 gap-1">
            <Text className="text-xs font-bold text-gm-success">✓ Confirmed Venue Address</Text>
            <Text className="text-sm font-semibold text-gm-text">{gig.venue.name}</Text>
            <Text className="text-xs text-gm-muted">{gig.venue.address}</Text>
            <Text className="text-xs text-gm-orange mt-1">Entrance: {gig.venue.gateInstructions}</Text>
            <Pressable
              onPress={() => setRideSheetOpen(true)}
              className="mt-2 py-2.5 rounded-xl bg-gm-surface border border-gm-purple/50 items-center"
            >
              <Text className="text-xs font-bold text-gm-purpleSoft">
                Book Ride (Uber / Bolt / inDrive / GIG) →
              </Text>
            </Pressable>
          </View>
        </View>

        {!gig.applied ? (
          <View className="gap-3">
            <Text className="text-xs font-semibold text-gm-muted">Select Position</Text>
            <View className="flex-row flex-wrap gap-2">
              {gig.positions.map((p) => (
                <Pressable
                  key={p.role}
                  onPress={() => setSelectedRole(p.role)}
                  className={`px-3 py-2 rounded-xl border ${
                    selectedRole === p.role
                      ? 'bg-gm-purple border-gm-purple'
                      : 'bg-gm-charcoal border-gm-border'
                  }`}
                >
                  <Text className="text-xs font-semibold text-gm-text">{p.role}</Text>
                </Pressable>
              ))}
            </View>

            <View className="gap-1">
              <Text className="text-xs text-gm-muted">Your Quotation (₦)</Text>
              <TextInput
                value={fee}
                onChangeText={setFee}
                accessibilityLabel="Your quotation in Naira"
                keyboardType="numeric"
                placeholderTextColor={COLORS.muted}
                className="px-3 py-3 rounded-xl bg-gm-charcoal border border-gm-border text-xs text-gm-text"
              />
            </View>

            <Pressable
              onPress={() => {
                applyToGig(gig.id, selectedRole, Number(fee) || gig.budget);
                router.replace('/(tabs)/bookings');
              }}
              className="py-3.5 rounded-2xl bg-gm-orange items-center"
            >
              <Text className="text-sm font-bold text-gm-black">
                Submit Application ({formatNaira(Number(fee) || gig.budget)})
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="p-4 rounded-2xl bg-gm-success/15 border border-gm-success/40 items-center">
            <Text className="text-sm font-bold text-gm-success">Application Submitted ✓</Text>
          </View>
        )}
        </ScreenShell>
      </ScrollView>

      <RideOptionsSheet
        visible={rideSheetOpen}
        venue={gig.venue}
        onClose={() => setRideSheetOpen(false)}
      />
    </SafeAreaView>
  );
}
