import React from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import { Car, ExternalLink, MapPin, Package, X } from 'lucide-react-native';
import { Venue } from '@/types/models';
import { buildRideOptions, openRideProvider } from '@/services/transport';
import { COLORS } from '@/theme/tokens';

interface RideOptionsSheetProps {
  visible: boolean;
  venue: Venue | null;
  onClose: () => void;
}

export function RideOptionsSheet({ visible, venue, onClose }: RideOptionsSheetProps) {
  if (!venue) return null;
  const options = buildRideOptions(venue);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.8)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 18,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 440,
            backgroundColor: COLORS.charcoal,
            borderColor: COLORS.border,
            borderWidth: 1,
            borderRadius: 28,
            overflow: 'hidden',
          }}
        >
          {venue.photoUrl && (
            <Image
              source={{ uri: venue.photoUrl }}
              resizeMode="cover"
              style={{ width: '100%', height: 140 }}
              accessibilityLabel={`Photo of ${venue.name}`}
            />
          )}

          <View style={{ padding: 20, gap: 14 }}>
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-gm-orange uppercase">
                  Get to the Venue
                </Text>
                <Text className="text-lg font-bold text-gm-text mt-0.5">{venue.name}</Text>
                <View className="flex-row items-center gap-1 mt-1">
                  <MapPin size={12} color={COLORS.muted} />
                  <Text className="text-xs text-gm-muted flex-1" numberOfLines={2}>
                    {venue.address}
                  </Text>
                </View>
                {venue.gateInstructions ? (
                  <Text className="text-xs text-gm-purpleSoft mt-1">
                    Landmark: {venue.gateInstructions}
                  </Text>
                ) : null}
              </View>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close ride options"
                className="w-8 h-8 rounded-xl bg-gm-surface border border-gm-border items-center justify-center"
              >
                <X size={16} color={COLORS.white} />
              </Pressable>
            </View>

            <View className="gap-2">
              {options.map((opt) => (
                <Pressable
                  key={opt.id}
                  onPress={() => openRideProvider(opt).catch(() => {})}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${opt.name} for ${venue.name}`}
                  className="flex-row items-center gap-3 p-3 rounded-2xl bg-gm-surface border border-gm-border active:opacity-85"
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {opt.id === 'gigl' ? (
                      <Package size={18} color={opt.accent} />
                    ) : opt.id === 'maps' ? (
                      <MapPin size={18} color={opt.accent} />
                    ) : (
                      <Car size={18} color={opt.accent} />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-gm-text">{opt.name}</Text>
                    <Text className="text-xs text-gm-muted">{opt.subtitle}</Text>
                  </View>
                  <ExternalLink size={15} color={COLORS.muted} />
                </Pressable>
              ))}
            </View>

            <Text className="text-xs text-gm-muted text-center">
              Opens your chosen ride or logistics app with the destination prefilled. Live fare APIs can be added once partner keys are issued.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
