import React from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScreenShell } from '@/components/ScreenShell';
import { useR2Store } from '@/store/useR2Store';
import { useAppStore } from '@/store/useAppStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { requestWithdrawalRemote } from '@/services/r2Api';
import { formatNaira } from '@/theme/tokens';

export default function WalletScreen() {
  const router = useRouter();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const {
    walletGross,
    walletCommission,
    walletPending,
    walletAvailable,
    txns,
    requestWithdrawal,
  } = useR2Store();

  const handleWithdraw = async () => {
    const amount = Math.min(50000, walletAvailable);
    if (amount < 5000) {
      Alert.alert('Minimum Withdrawal', 'Minimum payout request is ₦5,000.');
      return;
    }
    try {
      if (isSupabaseConfigured && sessionUser) {
        await requestWithdrawalRemote(sessionUser.id, amount);
      }
      requestWithdrawal(amount);
      Alert.alert(
        'Withdrawal Queued',
        `${formatNaira(amount)} payout queued via Paystack${isSupabaseConfigured && sessionUser ? '.' : ' (Demo).'}`
      );
    } catch {
      Alert.alert('Withdrawal Not Queued', 'The payout request was not saved. Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 36, paddingTop: 12 }}>
        <ScreenShell maxWidth={720} style={{ paddingHorizontal: 18, gap: 14 }}>
        <View className="flex-row items-center justify-between pt-3">
          <View>
            <Text className="text-xs font-bold text-gm-orange">RELEASE 2 · FR-017 &amp; FR-018</Text>
            <Text className="text-lg font-bold text-gm-text">Wallet &amp; Earnings</Text>
          </View>
          <Pressable onPress={() => router.back()} className="px-3 py-1.5 rounded-lg bg-gm-surface">
            <Text className="text-xs font-semibold text-gm-text">Back</Text>
          </Pressable>
        </View>

        <View className="rounded-2xl p-5 bg-gm-charcoal border border-gm-purple/50 gap-3">
          <View>
            <Text className="text-xs text-gm-purpleSoft">AVAILABLE BALANCE</Text>
            <Text className="text-2xl font-extrabold text-gm-text mt-0.5">{formatNaira(walletAvailable)}</Text>
          </View>
          <View className="flex-row justify-between pt-3 border-t border-gm-border">
            <View>
              <Text className="text-xs text-gm-muted">Gross</Text>
              <Text className="text-xs font-bold text-gm-text">{formatNaira(walletGross)}</Text>
            </View>
            <View>
              <Text className="text-xs text-gm-muted">Commission</Text>
              <Text className="text-xs font-bold text-gm-orange">−{formatNaira(walletCommission)}</Text>
            </View>
            <View>
              <Text className="text-xs text-gm-muted">Pending</Text>
              <Text className="text-xs font-bold text-gm-text">{formatNaira(walletPending)}</Text>
            </View>
          </View>
          <Pressable onPress={handleWithdraw} className="py-3 rounded-xl bg-gm-orange items-center">
            <Text className="text-xs font-bold text-gm-black">Withdraw ₦50,000 (Demo)</Text>
          </Pressable>
        </View>

        <Text className="text-xs font-bold uppercase text-gm-muted">Append-Only Ledger History</Text>
        {txns.map((tx) => (
          <View
            key={tx.id}
            className="rounded-xl p-3.5 bg-gm-charcoal border border-gm-border flex-row items-center justify-between gap-2"
          >
            <View className="flex-1">
              <Text className="text-xs font-semibold text-gm-text">{tx.label}</Text>
              <Text className="text-xs text-gm-muted">{tx.status}</Text>
            </View>
            <Text className={`text-xs font-bold ${tx.positive ? 'text-gm-success' : 'text-gm-orange'}`}>
              {tx.amount}
            </Text>
          </View>
        ))}
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
