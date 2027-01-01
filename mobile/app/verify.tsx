import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MailCheck, ShieldCheck, Smartphone, Briefcase } from 'lucide-react-native';
import { ScreenShell } from '@/components/ScreenShell';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { hashReference, isValidNin, maskNin } from '@/lib/verification';
import { useAppStore } from '@/store/useAppStore';
import { COLORS } from '@/theme/tokens';

export default function VerifyScreen() {
  const router = useRouter();
  const sessionUser = useAppStore((s) => s.sessionUser);

  const [emailVerified, setEmailVerified] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');

  const [ninInput, setNinInput] = useState('');
  const [consent, setConsent] = useState(false);
  const [ninStatus, setNinStatus] = useState<'none' | 'pending' | 'approved'>('none');
  const [ninMasked, setNinMasked] = useState('');
  const [ninMsg, setNinMsg] = useState('');
  const [ninErr, setNinErr] = useState('');
  const [submittingNin, setSubmittingNin] = useState(false);

  const [portfolioStatus, setPortfolioStatus] = useState<'none' | 'pending'>('none');

  useEffect(() => {
    if (!isSupabaseConfigured || !sessionUser) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email_confirmed_at) setEmailVerified(true);
    });
    supabase
      .from('user_verifications')
      .select('verification_type, masked_reference, status')
      .eq('user_id', sessionUser.id)
      .then(({ data }) => {
        if (!Array.isArray(data)) return;
        for (const row of data) {
          if (row.verification_type === 'identity_nin') {
            setNinStatus(row.status === 'approved' ? 'approved' : 'pending');
            if (row.masked_reference) setNinMasked(row.masked_reference);
          }
          if (row.verification_type === 'portfolio') setPortfolioStatus('pending');
        }
      });
  }, [sessionUser]);

  const handleResendEmail = async () => {
    if (!isSupabaseConfigured || !sessionUser?.email) {
      setEmailMsg('Sign in with a live Supabase account to send a confirmation link.');
      return;
    }
    setResendingEmail(true);
    setEmailMsg('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: sessionUser.email,
      });
      if (error) throw error;
      setEmailMsg(`Confirmation link sent to ${sessionUser.email}. Check your Inbox & Spam folder.`);
    } catch (err: any) {
      setEmailMsg(err?.message ?? 'Could not resend confirmation email right now.');
    } finally {
      setResendingEmail(false);
    }
  };

  const handleSubmitNin = async () => {
    setNinErr('');
    setNinMsg('');
    if (!isValidNin(ninInput)) {
      setNinErr('Enter a valid 11-digit Nigerian National Identification Number (NIN).');
      return;
    }
    if (!consent) {
      setNinErr('Please accept the NDPA 2023 verification consent before submitting.');
      return;
    }
    setSubmittingNin(true);
    try {
      const masked = maskNin(ninInput);
      const digest = await hashReference(ninInput);
      if (isSupabaseConfigured && sessionUser) {
        const { error } = await supabase.from('user_verifications').upsert(
          {
            user_id: sessionUser.id,
            verification_type: 'identity_nin',
            masked_reference: masked,
            reference_hash: digest,
            consent_given: true,
            status: 'pending',
          },
          { onConflict: 'user_id,verification_type' }
        );
        if (error) throw error;
      }
      setNinMasked(masked);
      setNinStatus('pending');
      setNinInput('');
      setNinMsg(
        `Submitted securely as ${masked}. Your raw NIN was never stored — an admin will review your request.`
      );
    } catch (err: any) {
      setNinErr(err?.message ?? 'Could not submit verification right now.');
    } finally {
      setSubmittingNin(false);
    }
  };

  const handleRequestPortfolio = async () => {
    if (isSupabaseConfigured && sessionUser) {
      await supabase.from('user_verifications').upsert(
        {
          user_id: sessionUser.id,
          verification_type: 'portfolio',
          consent_given: true,
          status: 'pending',
        },
        { onConflict: 'user_id,verification_type' }
      );
    }
    setPortfolioStatus('pending');
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }}>
        <ScreenShell maxWidth={680} style={{ paddingHorizontal: 18, gap: 14 }}>
          <View className="flex-row items-center justify-between pt-2">
            <View>
              <Text className="text-xs font-bold text-gm-orange">FR-021 · NDPA 2023</Text>
              <Text className="text-xl font-bold text-gm-text">Verification Center</Text>
            </View>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
              accessibilityRole="button"
              accessibilityLabel="Close verification center"
              className="px-3.5 py-2 rounded-xl bg-gm-surface border border-gm-border"
            >
              <Text className="text-xs font-semibold text-gm-text">Back</Text>
            </Pressable>
          </View>

          <Text className="text-xs text-gm-muted leading-5">
            Every badge shows exactly what has been verified — Email, Phone, NIN Identity, or Portfolio. Raw NIN digits are hashed on-device and never stored in plaintext.
          </Text>

          {/* 1. Email Verification */}
          <View className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-3">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2.5 flex-1">
                <MailCheck size={20} color={emailVerified ? COLORS.success : COLORS.orange} />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-gm-text">Email Verification</Text>
                  <Text className="text-xs text-gm-muted" numberOfLines={1}>
                    {sessionUser ? sessionUser.email : 'Demo profile (sign in to verify live email)'}
                  </Text>
                </View>
              </View>
              <View className={`px-2.5 py-1 rounded-full ${emailVerified ? 'bg-gm-success/20' : 'bg-gm-orange/20'}`}>
                <Text className={`text-xs font-bold ${emailVerified ? 'text-gm-success' : 'text-gm-orange'}`}>
                  {emailVerified ? 'Verified ✓' : 'Pending'}
                </Text>
              </View>
            </View>

            {!emailVerified && (
              <Pressable
                disabled={resendingEmail}
                onPress={handleResendEmail}
                className="py-2.5 rounded-xl bg-gm-surface border border-gm-border items-center"
              >
                <Text className="text-xs font-semibold text-gm-text">
                  {resendingEmail ? 'Sending...' : 'Resend Confirmation Email'}
                </Text>
              </Pressable>
            )}
            {Boolean(emailMsg) && <Text className="text-xs text-gm-purpleSoft">{emailMsg}</Text>}
          </View>

          {/* 2. Phone / OTP Verification */}
          <View className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2.5 flex-1">
                <Smartphone size={20} color={COLORS.purpleSoft} />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-gm-text">Phone Number (SMS OTP)</Text>
                  <Text className="text-xs text-gm-muted">Enable Twilio / Termii SMS provider in Supabase Auth</Text>
                </View>
              </View>
              <View className="px-2.5 py-1 rounded-full bg-gm-surface border border-gm-border">
                <Text className="text-xs font-semibold text-gm-muted">Setup Req.</Text>
              </View>
            </View>
          </View>

          {/* 3. NIN Identity Verification */}
          <View className="rounded-3xl p-4 bg-gm-charcoal border border-gm-purple/40 gap-3">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2.5 flex-1">
                <ShieldCheck size={20} color={ninStatus === 'approved' ? COLORS.success : COLORS.orange} />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-gm-text">Identity Verification (NIN)</Text>
                  <Text className="text-xs text-gm-muted">
                    {ninMasked ? `Submitted: ${ninMasked}` : '11-digit NIN · Masked & hashed (NDPA 2023)'}
                  </Text>
                </View>
              </View>
              <View
                className={`px-2.5 py-1 rounded-full ${
                  ninStatus === 'approved'
                    ? 'bg-gm-success/20'
                    : ninStatus === 'pending'
                      ? 'bg-gm-orange/20'
                      : 'bg-gm-surface border border-gm-border'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    ninStatus === 'approved'
                      ? 'text-gm-success'
                      : ninStatus === 'pending'
                        ? 'text-gm-orange'
                        : 'text-gm-muted'
                  }`}
                >
                  {ninStatus === 'approved' ? 'Verified ✓' : ninStatus === 'pending' ? 'In Review' : 'Not Started'}
                </Text>
              </View>
            </View>

            {ninStatus === 'none' && (
              <>
                <TextInput
                  value={ninInput}
                  onChangeText={setNinInput}
                  accessibilityLabel="11-digit National Identification Number"
                  placeholder="Enter 11-digit NIN"
                  keyboardType="numeric"
                  maxLength={11}
                  placeholderTextColor={COLORS.muted}
                  className="px-4 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text tracking-widest"
                />
                <View className="flex-row items-center justify-between gap-3">
                  <Text className="text-xs text-gm-muted flex-1 leading-5">
                    I consent to GIGMASTA hashing &amp; reviewing my NIN reference solely for identity verification (NDPA 2023).
                  </Text>
                  <Switch
                    value={consent}
                    onValueChange={setConsent}
                    accessibilityLabel="Consent to NIN verification"
                    trackColor={{ true: COLORS.orange, false: COLORS.border }}
                  />
                </View>
                <Pressable
                  disabled={submittingNin}
                  onPress={handleSubmitNin}
                  className="py-3 rounded-xl bg-gm-orange items-center flex-row justify-center gap-2"
                >
                  {submittingNin && <ActivityIndicator size="small" color={COLORS.black} />}
                  <Text className="text-xs font-bold text-gm-black">
                    {submittingNin ? 'Submitting...' : 'Submit NIN for Review'}
                  </Text>
                </Pressable>
              </>
            )}

            {Boolean(ninErr) && <Text className="text-xs text-red-300">{ninErr}</Text>}
            {Boolean(ninMsg) && <Text className="text-xs text-gm-success">{ninMsg}</Text>}
            <Text className="text-xs text-gm-muted">
              Note: Automated live NIMC lookup requires a licensed Nigerian KYC provider (e.g., Smile ID, Dojah, or Prembly) connected via Edge Function.
            </Text>
          </View>

          {/* 4. Portfolio Verification */}
          <View className="rounded-3xl p-4 bg-gm-charcoal border border-gm-border gap-3">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2.5 flex-1">
                <Briefcase size={20} color={COLORS.purpleSoft} />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-gm-text">Professional Portfolio Badge</Text>
                  <Text className="text-xs text-gm-muted">Review of live clips, past gigs &amp; social links</Text>
                </View>
              </View>
              <Pressable
                disabled={portfolioStatus === 'pending'}
                onPress={handleRequestPortfolio}
                className={`px-3 py-2 rounded-xl ${portfolioStatus === 'pending' ? 'bg-gm-orange/20' : 'bg-gm-purple'}`}
              >
                <Text className={`text-xs font-bold ${portfolioStatus === 'pending' ? 'text-gm-orange' : 'text-gm-text'}`}>
                  {portfolioStatus === 'pending' ? 'Requested ✓' : 'Request'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
