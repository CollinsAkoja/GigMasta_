import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Linking, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ExternalLink, Trash2 } from 'lucide-react-native';
import { ScreenShell } from '@/components/ScreenShell';
import { useAppStore } from '@/store/useAppStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { createSkillRemote } from '@/services/api';
import { signOut } from '@/services/auth';
import { SocialPlatform } from '@/types/models';
import { COLORS } from '@/theme/tokens';

const SKILL_PRESETS = [
  'Bass Guitar',
  'Lead Guitar',
  'Saxophone',
  'Music Producer / Beatmaker',
  'Backup Vocalist (Tenor)',
  'Sound Engineer',
  'Talking Drum / Percussion',
];

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const PLATFORMS: SocialPlatform[] = [
  'Instagram',
  'TikTok',
  'YouTube',
  'X',
  'Spotify',
  'Audiomack',
  'Apple Music',
  'SoundCloud',
];

export default function ProfileScreen() {
  const router = useRouter();
  const { skills, addSkill, socialLinks, addSocialLink, removeSocialLink, sessionUser, setSessionUser } =
    useAppStore();
  const [platform, setPlatform] = useState<SocialPlatform>('YouTube');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [skillName, setSkillName] = useState('Bass Guitar');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [skillRate, setSkillRate] = useState('₦70,000');
  const [skillGenres, setSkillGenres] = useState('Gospel, Afrobeats');

  const handleSaveSkill = () => {
    const newSkill = {
      name: skillName.trim() || 'Bass Guitar',
      category: 'Instrumentalist',
      level: skillLevel,
      years: '1 yr',
      rate: skillRate.trim() || '₦70,000',
      genres: skillGenres.trim() || 'Gospel, Afrobeats',
    };
    addSkill(newSkill);
    if (isSupabaseConfigured && sessionUser) {
      createSkillRemote(sessionUser.id, newSkill).catch(() => {});
    }
    setSkillModalOpen(false);
  };

  const handleAddLink = () => {
    const trimmed = linkUrl.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setLinkError('Please enter a full link starting with https://');
      return;
    }
    setLinkError('');
    addSocialLink(platform, trimmed);
    setLinkUrl('');
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 110, paddingTop: 12 }}>
        <ScreenShell maxWidth={760} style={{ paddingHorizontal: 18, gap: 14 }}>
        <View className="rounded-2xl p-4 bg-gm-charcoal border border-gm-purple/50 gap-3 mt-2">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="w-14 h-14 rounded-2xl bg-gm-purple items-center justify-center">
                <Text className="text-lg font-extrabold text-gm-text">TO</Text>
              </View>
              <View>
                <Text className="text-base font-bold text-gm-text">
                  {sessionUser ? sessionUser.stageName : 'Tobi "Sticks"'}
                </Text>
                <Text className="text-xs text-gm-muted">
                  {sessionUser ? sessionUser.email : 'Kubwa, FCT Abuja · Demo'}
                </Text>
                <Text className="text-xs text-gm-orange mt-0.5">★ 4.9 · 42 completed gigs</Text>
              </View>
            </View>
            <Pressable
              onPress={() => router.push('/digital-id')}
              className="px-3 py-1.5 rounded-xl bg-white"
            >
              <Text className="text-xs font-bold text-gm-black">ID QR</Text>
            </Pressable>
          </View>

          <View className="flex-row flex-wrap items-center gap-1.5">
            <View className="px-2.5 py-0.5 rounded-full bg-gm-success/20">
              <Text className="text-xs text-gm-success">✓ Email Verified</Text>
            </View>
            <View className="px-2.5 py-0.5 rounded-full bg-gm-success/20">
              <Text className="text-xs text-gm-success">✓ Phone Verified</Text>
            </View>
            <Pressable
              onPress={() => router.push('/verify' as any)}
              accessibilityRole="button"
              accessibilityLabel="Open Verification Center for email and NIN"
              className="px-2.5 py-0.5 rounded-full bg-gm-orange/20 border border-gm-orange/40"
            >
              <Text className="text-xs font-semibold text-gm-orange">NIN / ID Verify →</Text>
            </Pressable>
          </View>
        </View>

        <View className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-xs font-bold uppercase text-gm-text">Instruments &amp; Skills</Text>
              <Text className="text-xs text-gm-muted">One account · {skills.length} active skills</Text>
            </View>
            <Pressable onPress={() => setSkillModalOpen(true)} className="px-3 py-1.5 rounded-xl bg-gm-orange">
              <Text className="text-xs font-bold text-gm-black">+ Add Skill</Text>
            </Pressable>
          </View>

          {skills.map((s) => (
            <View
              key={s.id}
              className="rounded-xl p-3 bg-gm-surface border border-gm-border flex-row items-center justify-between"
            >
              <View className="flex-1 pr-2">
                <Text className="text-xs font-bold text-gm-text">{s.name}</Text>
                <Text className="text-xs text-gm-muted">
                  {s.level} · {s.years} · {s.genres}
                </Text>
              </View>
              <Text className="text-xs font-bold text-gm-purpleSoft">{s.rate}</Text>
            </View>
          ))}
        </View>

        {/* Social Media & External Music Links (Links/embeds only — copyright safe) */}
        <View className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
          <View>
            <Text className="text-xs font-bold uppercase text-gm-text">Social &amp; Music Links</Text>
            <Text className="text-xs text-gm-muted">External links only · No unauthorised audio re-hosting</Text>
          </View>

          {socialLinks.map((link) => (
            <View
              key={link.id}
              className="rounded-xl p-2.5 bg-gm-surface border border-gm-border flex-row items-center justify-between gap-2"
            >
              <Pressable
                onPress={() => Linking.openURL(link.url).catch(() => {})}
                className="flex-1 flex-row items-center gap-2"
              >
                <ExternalLink size={14} color={COLORS.purpleSoft} />
                <View className="flex-1">
                  <Text className="text-xs font-bold text-gm-text">{link.platform}</Text>
                  <Text className="text-xs text-gm-muted" numberOfLines={1}>
                    {link.url}
                  </Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => removeSocialLink(link.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${link.platform} link`}
                hitSlop={10}
                className="p-2"
              >
                <Trash2 size={14} color={COLORS.muted} />
              </Pressable>
            </View>
          ))}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {PLATFORMS.map((p) => (
              <Pressable
                key={p}
                onPress={() => setPlatform(p)}
                className={`px-2.5 py-1 rounded-full border ${
                  platform === p ? 'bg-gm-purple border-gm-purple' : 'bg-gm-surface border-gm-border'
                }`}
              >
                <Text className="text-xs text-gm-text font-medium">{p}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View className="flex-row gap-2">
            <TextInput
              value={linkUrl}
              onChangeText={setLinkUrl}
              accessibilityLabel="Social or music profile URL"
              placeholder={`https://... (${platform})`}
              placeholderTextColor={COLORS.muted}
              autoCapitalize="none"
              keyboardType="url"
              className="flex-1 px-3 py-2 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text"
            />
            <Pressable onPress={handleAddLink} className="px-3.5 py-2 rounded-xl bg-gm-orange justify-center">
              <Text className="text-xs font-bold text-gm-black">Add</Text>
            </Pressable>
          </View>
          {Boolean(linkError) && (
            <Text className="text-xs text-red-300">{linkError}</Text>
          )}
        </View>

        {/* Release 2 Preview Hub */}
        <View className="rounded-2xl p-4 bg-gm-charcoal border border-gm-border gap-2.5">
          <View>
            <Text className="text-xs font-bold uppercase text-gm-orange">Release 2 Preview</Text>
            <Text className="text-xs text-gm-muted">Community, Creator Store &amp; Payouts</Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {[
              { label: 'Social Feed', href: '/feed' },
              { label: 'Communities', href: '/communities' },
              { label: 'Music & Loops Store', href: '/music' },
              { label: 'Wallet & Earnings', href: '/wallet' },
              { label: 'Bands, Studios & Gear', href: '/ecosystem' },
              { label: 'Later Release Labs', href: '/release-labs' },
            ].map((item) => (
              <Pressable
                key={item.href}
                onPress={() => router.push(item.href as any)}
                className="w-[48.5%] py-3 px-3 rounded-xl bg-gm-surface border border-gm-border"
              >
                <Text className="text-xs font-bold text-gm-text">{item.label}</Text>
                <Text className="text-xs text-gm-purpleSoft mt-0.5">Open →</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Account Session */}
        <Pressable
          onPress={async () => {
            if (sessionUser) {
              await signOut();
              setSessionUser(null);
            } else {
              router.push('/auth');
            }
          }}
          className="rounded-2xl py-3.5 bg-gm-charcoal border border-gm-border items-center"
        >
          <Text className="text-xs font-bold text-gm-text">
            {sessionUser
              ? 'Sign Out'
              : isSupabaseConfigured
                ? 'Sign In / Create Account'
                : 'Account Login (Supabase Demo Mode)'}
          </Text>
        </Pressable>
        </ScreenShell>
      </ScrollView>

      {/* Custom Multi-Skill Modal (FR-003) */}
      <Modal
        visible={skillModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSkillModalOpen(false)}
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
              gap: 12,
            }}
          >
            <View>
              <Text className="text-lg font-bold text-gm-text">Add Instrument / Skill</Text>
              <Text className="text-xs text-gm-muted mt-0.5">
                Stays on this same account — preserves all bookings &amp; reviews.
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {SKILL_PRESETS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setSkillName(s)}
                  className={`px-3 py-1.5 rounded-full border ${
                    skillName === s ? 'bg-gm-purple border-gm-purple' : 'bg-gm-surface border-gm-border'
                  }`}
                >
                  <Text className="text-xs text-gm-text font-medium">{s}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View className="flex-row gap-2">
              {SKILL_LEVELS.map((lvl) => (
                <Pressable
                  key={lvl}
                  onPress={() => setSkillLevel(lvl)}
                  className={`flex-1 py-2 rounded-xl border items-center ${
                    skillLevel === lvl ? 'bg-gm-orange/20 border-gm-orange' : 'bg-gm-surface border-gm-border'
                  }`}
                >
                  <Text className={`text-xs font-semibold ${skillLevel === lvl ? 'text-gm-orange' : 'text-gm-muted'}`}>
                    {lvl}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View className="flex-row gap-2">
              <TextInput
                value={skillRate}
                onChangeText={setSkillRate}
                placeholder="Rate (₦70,000)"
                placeholderTextColor={COLORS.muted}
                className="flex-1 px-3 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text"
              />
              <TextInput
                value={skillGenres}
                onChangeText={setSkillGenres}
                placeholder="Genres"
                placeholderTextColor={COLORS.muted}
                className="flex-1 px-3 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text"
              />
            </View>

            <View className="flex-row gap-2 pt-1">
              <Pressable
                onPress={() => setSkillModalOpen(false)}
                className="flex-1 py-3 rounded-xl bg-gm-surface border border-gm-border items-center"
              >
                <Text className="text-xs font-semibold text-gm-text">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveSkill}
                className="flex-1 py-3 rounded-xl bg-gm-orange items-center"
              >
                <Text className="text-xs font-bold text-gm-black">Save Skill</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
