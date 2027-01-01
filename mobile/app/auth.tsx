import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Modal,
  Platform,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Eye, EyeOff, MailCheck, ArrowLeft } from 'lucide-react-native';
import { SignalGLogo } from '@/components/SignalGLogo';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { sendPasswordReset, signInWithEmail, signUpWithEmail } from '@/services/auth';
import { useAppStore } from '@/store/useAppStore';
import { UserRole } from '@/types/models';
import { COLORS } from '@/theme/tokens';
import { useToast } from '@/components/AppToast';

type AuthMode = 'login' | 'signup' | 'reset';

interface FeedbackState {
  kind: 'error' | 'success';
  text: string;
}

export default function AuthScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { showToast } = useToast();
  const { setRole, setSessionUser } = useAppStore();
  const [mode, setMode] = useState<AuthMode>(params.mode === 'signup' ? 'signup' : 'login');
  const [primaryRole, setPrimaryRole] = useState<UserRole>('musician');
  const [fullName, setFullName] = useState('');
  const [stageName, setStageName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityArea, setCityArea] = useState('Kubwa');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [mailModalTitle, setMailModalTitle] = useState('Check your email');
  const [mailModalBody, setMailModalBody] = useState('');
  const [resending, setResending] = useState(false);
  const isWide = width >= 900;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setFeedback(null);
  };

  const openEmailPopup = (title: string, body: string) => {
    setMailModalTitle(title);
    setMailModalBody(body);
    setMailModalOpen(true);
  };

  const handleResendVerification = async () => {
    if (!email.trim() || !isSupabaseConfigured) return;
    setResending(true);
    try {
      await supabase.auth.resend({ type: 'signup', email: email.trim() });
      setMailModalBody(
        `A fresh confirmation email was sent to ${email.trim()}. Check your Inbox and Spam/Promotions folders.`
      );
    } catch {
      setMailModalBody(
        `Could not resend right now. Please wait a minute and check your Spam folder for ${email.trim()}.`
      );
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async () => {
    setFeedback(null);
    if (!email.trim() || !email.includes('@')) {
      setFeedback({ kind: 'error', text: 'Please enter a valid email address.' });
      showToast({ title: 'Check your email', message: 'Please enter a valid email address.', style: 'error' });
      return;
    }
    setLoading(true);
    try {
      if (mode === 'reset') {
        await sendPasswordReset(email);
        setMode('login');
        openEmailPopup(
          'Password reset sent',
          `We sent a recovery link to ${email.trim()}. Open your inbox (and spam folder), click the link, then sign back in.`
        );
        showToast({ title: 'Password reset sent', message: 'Check your inbox and spam folder.', style: 'pop' });
      } else if (mode === 'signup') {
        if (!fullName.trim()) {
          setFeedback({ kind: 'error', text: 'Please enter your full name.' });
          showToast({ title: 'Full name required', message: 'Tell us what to call you.', style: 'error' });
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setFeedback({ kind: 'error', text: 'Password must be at least 6 characters.' });
          showToast({ title: 'Password too short', message: 'Use at least 6 characters.', style: 'error' });
          setLoading(false);
          return;
        }
        const session = await signUpWithEmail({
          fullName,
          stageName,
          phone,
          email,
          password,
          primaryRole,
          cityArea,
        });
        setRole(primaryRole);
        if (session?.user) {
          setSessionUser({
            id: session.user.id,
            email: session.user.email ?? email.trim(),
            fullName: fullName.trim(),
            stageName: stageName.trim() || fullName.trim(),
          });
          router.replace('/(tabs)/discover');
          showToast({ title: 'Welcome to GIGMASTA', message: 'Your account is ready.', style: 'confetti' });
        } else {
          setMode('login');
          openEmailPopup(
            'Confirm your email',
            `Your GIGMASTA account was created! We sent a verification link to ${email.trim()}. Open your email app, click the link to confirm, and then sign in here.`
          );
          showToast({ title: 'Confirm your email', message: 'A verification link was sent to your inbox.', style: 'pop' });
        }
      } else {
        if (!password) {
          setFeedback({ kind: 'error', text: 'Please enter your password.' });
          showToast({ title: 'Password required', style: 'error' });
          setLoading(false);
          return;
        }
        const session = await signInWithEmail(email, password);
        setSessionUser({
          id: session.user.id,
          email: session.user.email ?? email.trim(),
          fullName: (session.user.user_metadata?.full_name as string) || 'GIGMASTA Member',
          stageName:
            (session.user.user_metadata?.stage_name as string) ||
            (session.user.user_metadata?.full_name as string) ||
            'GIGMASTA Member',
        });
        router.replace('/(tabs)/discover');
        showToast({ title: 'Signed in', message: 'Welcome back to GIGMASTA.', style: 'clean' });
      }
    } catch (err: any) {
      const msg = String(err?.message ?? 'Could not complete request.');
      if (/email not confirmed/i.test(msg)) {
        openEmailPopup(
          'Email not confirmed yet',
          `Please confirm ${email.trim()} by clicking the verification link in your inbox (check Spam/Promotions too) before signing in.`
        );
      } else {
        setFeedback({ kind: 'error', text: msg });
        showToast({ title: 'Authentication failed', message: msg, style: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 18,
          paddingVertical: 28,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: isWide ? 1040 : 460,
            alignSelf: 'center',
            backgroundColor: COLORS.charcoal,
            borderColor: COLORS.border,
            borderWidth: 1,
            borderRadius: 28,
            padding: Platform.OS === 'web' ? 28 : 20,
            gap: isWide ? 28 : 16,
            flexDirection: isWide ? 'row' : 'column',
            shadowColor: COLORS.purple,
            shadowOpacity: 0.16,
            shadowRadius: 32,
            shadowOffset: { width: 0, height: 14 },
          }}
        >
          <View style={{ width: isWide ? 520 : '100%', gap: 16 }}>
          {/* Card Header */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <SignalGLogo size={34} />
              <View>
                <Text className="text-lg font-extrabold tracking-wider text-gm-text">
                  GIGM<Text className="text-gm-orange">A</Text>STA
                </Text>
                <Text className="text-xs text-gm-muted">Abuja Music Ecosystem</Text>
              </View>
            </View>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/discover'))}
              className="flex-row items-center gap-1 px-3 py-1.5 rounded-xl bg-gm-surface border border-gm-border"
            >
              <ArrowLeft size={14} color={COLORS.white} />
              <Text className="text-xs font-semibold text-gm-text">Back</Text>
            </Pressable>
          </View>

          <View>
            <Text className="text-xl font-bold text-gm-text">
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'signup'
                  ? 'Create your account'
                  : 'Reset your password'}
            </Text>
            <Text className="text-sm text-gm-muted mt-1">
              {mode === 'login'
                ? 'Sign in to manage your gigs, bookings, and profile.'
                : mode === 'signup'
                  ? 'One account lets you work as a musician, producer, or organiser.'
                  : 'Enter your email and we will send a recovery link.'}
            </Text>
          </View>

          <View
            className={`self-start px-3 py-1 rounded-full border ${
              isSupabaseConfigured
                ? 'bg-gm-success/15 border-gm-success/40'
                : 'bg-gm-orange/15 border-gm-orange/40'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                isSupabaseConfigured ? 'text-gm-success' : 'text-gm-orange'
              }`}
            >
              {isSupabaseConfigured ? '● Live Supabase Connected' : '● Demo Mode Active'}
            </Text>
          </View>

          {feedback && (
            <View
              className={`rounded-2xl p-3.5 border ${
                feedback.kind === 'error'
                  ? 'bg-gm-danger/15 border-gm-danger/50'
                  : 'bg-gm-success/15 border-gm-success/50'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  feedback.kind === 'error' ? 'text-red-300' : 'text-gm-success'
                }`}
              >
                {feedback.kind === 'error' ? 'Check your details' : 'Done'}
              </Text>
              <Text className="text-sm text-gm-text/90 mt-1 leading-5">{feedback.text}</Text>
            </View>
          )}

          {/* Mode Toggle */}
          <View className="flex-row p-1 rounded-2xl bg-gm-black border border-gm-border gap-1">
            {(['login', 'signup'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => switchMode(m)}
                className={`flex-1 py-2.5 rounded-xl items-center ${mode === m ? 'bg-gm-purple' : ''}`}
              >
                <Text className={`text-sm font-bold ${mode === m ? 'text-gm-text' : 'text-gm-muted'}`}>
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'signup' && (
            <View className="gap-3">
              <View className="flex-row gap-2">
                {(['musician', 'organiser'] as const).map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setPrimaryRole(r)}
                    className={`flex-1 py-2.5 rounded-xl border items-center ${
                      primaryRole === r
                        ? 'bg-gm-orange/20 border-gm-orange'
                        : 'bg-gm-surface border-gm-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold capitalize ${
                        primaryRole === r ? 'text-gm-orange' : 'text-gm-muted'
                      }`}
                    >
                      {r === 'musician' ? 'Musician / Creator' : 'Event Organiser'}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View className="gap-1">
                <Text className="text-xs font-medium text-gm-muted">Full Name</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="e.g. Tobi Okafor"
                  placeholderTextColor={COLORS.muted}
                  className="px-4 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
                />
              </View>

              <View className="gap-1">
                <Text className="text-xs font-medium text-gm-muted">Stage Name (Optional)</Text>
                <TextInput
                  value={stageName}
                  onChangeText={setStageName}
                  placeholder='e.g. Tobi "Sticks"'
                  placeholderTextColor={COLORS.muted}
                  className="px-4 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
                />
              </View>

              <View className="flex-row gap-2.5">
                <View className="flex-1 gap-1">
                  <Text className="text-xs font-medium text-gm-muted">Phone</Text>
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="+234 800..."
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.muted}
                    className="px-3.5 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
                  />
                </View>
                <View className="flex-1 gap-1">
                  <Text className="text-xs font-medium text-gm-muted">Abuja Area</Text>
                  <TextInput
                    value={cityArea}
                    onChangeText={setCityArea}
                    placeholder="Kubwa"
                    placeholderTextColor={COLORS.muted}
                    className="px-3.5 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
                  />
                </View>
              </View>
            </View>
          )}

          <View className="gap-1">
            <Text className="text-xs font-medium text-gm-muted">Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                accessibilityLabel="Email address"
                placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={COLORS.muted}
              className="px-4 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
            />
          </View>

          {mode !== 'reset' && (
            <View className="gap-1">
              <Text className="text-xs font-medium text-gm-muted">Password</Text>
              <View className="flex-row items-center rounded-xl bg-gm-surface border border-gm-border pr-3">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  accessibilityLabel="Password"
                  placeholder="Min 6 characters"
                  secureTextEntry={!showPassword}
                  placeholderTextColor={COLORS.muted}
                  onSubmitEditing={handleSubmit}
                  className="flex-1 px-4 py-3 text-sm text-gm-text"
                />
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  hitSlop={10}
                >
                  {showPassword ? (
                    <EyeOff size={18} color={COLORS.muted} />
                  ) : (
                    <Eye size={18} color={COLORS.muted} />
                  )}
                </Pressable>
              </View>
            </View>
          )}

          <Pressable
            disabled={loading}
            onPress={handleSubmit}
            className="py-3.5 rounded-2xl bg-gm-orange items-center flex-row justify-center gap-2 mt-1 active:opacity-90 disabled:opacity-60"
          >
            {loading && <ActivityIndicator size="small" color={COLORS.black} />}
            <Text className="text-sm font-bold text-gm-black">
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : mode === 'signup'
                    ? 'Creating account...'
                    : 'Sending link...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </Text>
          </Pressable>

          <View className="flex-row items-center justify-between pt-1">
            <Pressable onPress={() => switchMode(mode === 'reset' ? 'login' : 'reset')}>
              <Text className="text-xs font-semibold text-gm-purpleSoft">
                {mode === 'reset' ? '← Back to Sign In' : 'Forgot password?'}
              </Text>
            </Pressable>
            <Pressable onPress={() => router.replace('/(tabs)/discover')}>
              <Text className="text-xs font-semibold text-gm-muted">Explore Demo →</Text>
            </Pressable>
          </View>
          </View>

          {isWide && (
            <View
              className="bg-gm-midnight border border-gm-champagne/30"
              style={{
                flex: 1,
                minHeight: 590,
                borderRadius: 24,
                padding: 28,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <SignalGLogo size={92} />
              <Text className="text-3xl font-extrabold tracking-widest text-gm-onPrimary mt-5">
                GIGM<Text className="text-gm-orange">A</Text>STA
              </Text>
              <Text className="text-sm text-gm-champagne text-center leading-6 mt-3">
                Your Talent. Your Stage. Your Next Gig.
              </Text>
              <View className="flex-row items-end gap-2 mt-8" style={{ height: 86 }}>
                {[26, 42, 68, 34, 76, 48, 28].map((height, i) => (
                  <View
                    key={i}
                    style={{
                      width: 9,
                      height,
                      borderRadius: 999,
                      backgroundColor: i % 3 === 0 ? COLORS.coral : i % 3 === 1 ? COLORS.purple : COLORS.teal,
                    }}
                  />
                ))}
              </View>
              <Text className="text-xs text-gm-champagne/80 text-center mt-5">
                Find opportunities, build collaborations and bring unforgettable performances to life.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Cross-Platform Email Verification / Inbox Popup Modal */}
      <Modal
        visible={mailModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMailModalOpen(false)}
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
              maxWidth: 400,
              backgroundColor: COLORS.charcoal,
              borderColor: COLORS.purple,
              borderWidth: 1,
              borderRadius: 26,
              padding: 24,
              gap: 14,
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 20,
                backgroundColor: COLORS.purpleDim,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MailCheck size={30} color={COLORS.orange} />
            </View>
            <Text className="text-xl font-bold text-gm-text text-center">{mailModalTitle}</Text>
            <Text className="text-sm text-gm-muted text-center leading-5">{mailModalBody}</Text>

            <View className="w-full gap-2.5 pt-2">
              <Pressable
                onPress={() => {
                  const target = email.toLowerCase().includes('@gmail')
                    ? 'https://mail.google.com'
                    : `mailto:${email.trim()}`;
                  Linking.openURL(target).catch(() => {});
                }}
                className="w-full py-3.5 rounded-2xl bg-gm-orange items-center"
              >
                <Text className="text-sm font-bold text-gm-black">Open My Email App ↗</Text>
              </Pressable>

              <Pressable
                disabled={resending}
                onPress={handleResendVerification}
                className="w-full py-3 rounded-2xl bg-gm-surface border border-gm-border items-center"
              >
                <Text className="text-xs font-semibold text-gm-text">
                  {resending ? 'Resending...' : 'Resend Confirmation Email'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMailModalOpen(false)}
                className="w-full py-2.5 items-center"
              >
                <Text className="text-xs font-semibold text-gm-purpleSoft">I’ll Confirm &amp; Sign In</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
