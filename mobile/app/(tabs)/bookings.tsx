import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp, Navigation, Star } from 'lucide-react-native';
import { ScreenShell } from '@/components/ScreenShell';
import { RideOptionsSheet } from '@/components/RideOptionsSheet';
import { useAppStore } from '@/store/useAppStore';
import { Booking, Venue } from '@/types/models';
import { COLORS, formatNaira } from '@/theme/tokens';

export default function BookingsScreen() {
  const { bookings, advanceBookingStatus, submitBookingReview } = useAppStore();
  const [tab, setTab] = useState<'active' | 'completed'>('active');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rideVenue, setRideVenue] = useState<Venue | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [stars, setStars] = useState(5);
  const [feedback, setFeedback] = useState('Smooth organisation, accurate gate pin, and prompt payout release!');

  const items = bookings.filter((b) =>
    tab === 'active' ? b.status !== 'Completed' : b.status === 'Completed'
  );

  const handleSaveReview = () => {
    if (!reviewTarget) return;
    submitBookingReview(reviewTarget.id, stars, feedback.trim() || 'Great gig experience.');
    setReviewTarget(null);
    setStars(5);
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 110, paddingTop: 12 }}>
        <ScreenShell maxWidth={760} style={{ paddingHorizontal: 18, gap: 14 }}>
          <View className="pt-2">
            <Text className="text-xl font-bold text-gm-text">Bookings &amp; Lifecycle</Text>
            <Text className="text-xs text-gm-muted mt-0.5">
              FR-009 · FR-019 · Auditable statuses, payment splits &amp; verified reviews
            </Text>
          </View>

          <View className="flex-row p-1 rounded-2xl bg-gm-charcoal border border-gm-border gap-1">
            {(['active', 'completed'] as const).map((k) => {
              const count = bookings.filter((b) =>
                k === 'active' ? b.status !== 'Completed' : b.status === 'Completed'
              ).length;
              return (
                <Pressable
                  key={k}
                  onPress={() => setTab(k)}
                  className={`flex-1 py-2.5 rounded-xl items-center ${tab === k ? 'bg-gm-purple' : ''}`}
                >
                  <Text className={`text-xs font-bold capitalize ${tab === k ? 'text-gm-text' : 'text-gm-muted'}`}>
                    {k} ({count})
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {items.map((b) => {
            const net = b.fee * (1 - b.commissionPct / 100);
            const expanded = expandedId === b.id;
            return (
              <View key={b.id} className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-3">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-xs font-mono text-gm-muted">{b.ref}</Text>
                    <Text className="text-base font-bold text-gm-text mt-0.5">{b.title}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">
                      {b.counterparty} · {b.role} · {b.area} · {b.date}
                    </Text>
                  </View>
                  <View
                    className={`px-2.5 py-1 rounded-full ${
                      b.status === 'Completed' || b.status === 'Confirmed'
                        ? 'bg-gm-success/20'
                        : b.status === 'In progress'
                          ? 'bg-gm-purple/25'
                          : 'bg-gm-orange/20'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        b.status === 'Completed' || b.status === 'Confirmed'
                          ? 'text-gm-success'
                          : b.status === 'In progress'
                            ? 'text-gm-purpleSoft'
                            : 'text-gm-orange'
                      }`}
                    >
                      {b.status}
                    </Text>
                  </View>
                </View>

                <View className="p-3 rounded-2xl bg-gm-surface border border-gm-border gap-1">
                  <Text className="text-xs text-gm-muted">
                    Agreed: <Text className="text-gm-text font-semibold">{formatNaira(b.fee)}</Text> · Fee{' '}
                    {b.commissionPct}% · Net:{' '}
                    <Text className="text-gm-success font-bold">{formatNaira(net)}</Text>
                  </Text>
                  <Text className="text-xs text-gm-orange">Gate: {b.venue.gateInstructions}</Text>
                  <Text className="text-xs text-gm-muted">Payment: {b.paymentState}</Text>
                </View>

                {/* Primary Actions */}
                <View className="flex-row flex-wrap gap-2">
                  {(b.status === 'Confirmed' || b.status === 'In progress') && (
                    <Pressable
                      onPress={() => setRideVenue(b.venue)}
                      className="flex-1 min-w-[160px] flex-row items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gm-orange"
                    >
                      <Navigation size={14} color={COLORS.black} />
                      <Text className="text-xs font-bold text-gm-black">Book Ride / Go</Text>
                    </Pressable>
                  )}

                  {b.status === 'Confirmed' && (
                    <Pressable
                      onPress={() =>
                        advanceBookingStatus(b.id, 'In progress', 'Marked in progress on event day')
                      }
                      className="flex-1 min-w-[120px] py-2.5 px-3 rounded-xl bg-gm-purple items-center"
                    >
                      <Text className="text-xs font-bold text-gm-text">Start Gig</Text>
                    </Pressable>
                  )}

                  {b.status === 'In progress' && (
                    <Pressable
                      onPress={() => {
                        advanceBookingStatus(b.id, 'Completed', 'Completed · Eligible for payout release');
                        setTab('completed');
                      }}
                      className="flex-1 min-w-[120px] py-2.5 px-3 rounded-xl bg-gm-success items-center"
                    >
                      <Text className="text-xs font-bold text-gm-black">Mark Complete</Text>
                    </Pressable>
                  )}

                  {b.status === 'Completed' && !b.reviewed && (
                    <Pressable
                      onPress={() => setReviewTarget(b)}
                      className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gm-purple"
                    >
                      <Star size={13} color={COLORS.white} />
                      <Text className="text-xs font-bold text-gm-text">Leave Review</Text>
                    </Pressable>
                  )}

                  {b.status === 'Completed' && b.reviewed && (
                    <View className="px-3 py-2.5 rounded-xl bg-gm-success/15 border border-gm-success/30">
                      <Text className="text-xs font-bold text-gm-success">Reviewed ✓</Text>
                    </View>
                  )}
                </View>

                {/* Expandable Audit History */}
                <Pressable
                  onPress={() => setExpandedId(expanded ? null : b.id)}
                  className="flex-row items-center justify-between pt-2 border-t border-gm-border"
                >
                  <Text className="text-xs font-semibold text-gm-muted">
                    Audit History ({b.history.length})
                  </Text>
                  {expanded ? (
                    <ChevronUp size={16} color={COLORS.muted} />
                  ) : (
                    <ChevronDown size={16} color={COLORS.muted} />
                  )}
                </Pressable>

                {expanded && (
                  <View className="gap-2 pt-1">
                    {b.history.map((h, i) => (
                      <View key={i} className="flex-row items-start gap-2.5">
                        <View
                          className={`w-2 h-2 rounded-full mt-1.5 ${
                            i === b.history.length - 1 ? 'bg-gm-orange' : 'bg-gm-purple'
                          }`}
                        />
                        <View className="flex-1">
                          <Text className="text-xs font-medium text-gm-text">{h.label}</Text>
                          <Text className="text-xs text-gm-muted">{h.time}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScreenShell>
      </ScrollView>

      {/* Verified Review Modal (FR-019) */}
      <Modal
        visible={Boolean(reviewTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setReviewTarget(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.78)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 420,
              backgroundColor: COLORS.charcoal,
              borderColor: COLORS.border,
              borderWidth: 1,
              borderRadius: 24,
              padding: 22,
              gap: 14,
            }}
          >
            <Text className="text-lg font-bold text-gm-text">
              Review {reviewTarget?.counterparty}
            </Text>
            <View className="flex-row justify-center gap-3 py-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setStars(n)}
                  accessibilityRole="button"
                  accessibilityLabel={`Rate ${n} ${n === 1 ? 'star' : 'stars'}`}
                  accessibilityState={{ selected: n <= stars }}
                  hitSlop={8}
                >
                  <Star
                    size={28}
                    color={n <= stars ? COLORS.orange : COLORS.border}
                    fill={n <= stars ? COLORS.orange : 'transparent'}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={feedback}
              onChangeText={setFeedback}
              accessibilityLabel="Written review feedback"
              multiline
              placeholder="Share feedback on communication, pin accuracy, and payout..."
              placeholderTextColor={COLORS.muted}
              className="px-3.5 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text min-h-[84px]"
            />
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => setReviewTarget(null)}
                className="flex-1 py-3 rounded-xl bg-gm-surface border border-gm-border items-center"
              >
                <Text className="text-xs font-semibold text-gm-text">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveReview}
                className="flex-1 py-3 rounded-xl bg-gm-orange items-center"
              >
                <Text className="text-xs font-bold text-gm-black">Submit Review</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <RideOptionsSheet
        visible={Boolean(rideVenue)}
        venue={rideVenue}
        onClose={() => setRideVenue(null)}
      />
    </SafeAreaView>
  );
}
