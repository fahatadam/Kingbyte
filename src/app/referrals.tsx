import * as Clipboard from 'expo-clipboard';
import { Copy, Gift, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { DashboardPageTitle, DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { EmptyPanel, ErrorPanel, RowsSkeleton } from '@/components/dashboard/DashboardStates';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';

export default function ReferralsScreen() {
  const { user, profile, profileLoading, profileError, refreshProfile } = useAuth();
  return (
    <DashboardScreen bottom>
      <DashboardScroll onRefresh={refreshProfile}>
        <DashboardPageTitle title="Invite Friends" description="Share your Kingbyte referral code." back />
        {profileLoading ? <RowsSkeleton label="Loading your referral code" /> : profileError ? (
          <ErrorPanel title="Couldn’t load your referral code" onRetry={refreshProfile} />
        ) : profile?.referral_code && user ? (
          <ReferralCode key={user.id} code={profile.referral_code} />
        ) : (
          <EmptyPanel icon={Gift} title="Referral code unavailable" description="Your code will appear here when it’s assigned." />
        )}
      </DashboardScroll>
    </DashboardScreen>
  );
}

function ReferralCode({ code }: { code: string }) {
  const [feedback, setFeedback] = useState('');

  async function copyCode() {
    try {
      const copied = await Clipboard.setStringAsync(code);
      setFeedback(copied ? 'Referral code copied.' : 'Couldn’t copy the code.');
    } catch {
      setFeedback('Couldn’t copy the code.');
    }
  }

  async function shareCode() {
    try {
      await Share.share({ message: `Use my Kingbyte referral code ${code} when you create your account.` });
    } catch {
      setFeedback('Couldn’t open sharing. You can copy your code instead.');
    }
  }

  return (
    <View style={styles.card}>
      <View style={dashboardStyles.iconTile}><Gift size={21} color={DashboardColors.primary} /></View>
      <Text style={dashboardStyles.body}>Your referral code</Text>
      <Text selectable style={dashboardStyles.title}>{code}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={copyCode} style={({ pressed }) => [styles.action, pressed && dashboardStyles.pressed]}>
          <Copy size={17} color={DashboardColors.primary} />
          <Text style={styles.label}>Copy code</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={shareCode} style={({ pressed }) => [styles.action, pressed && dashboardStyles.pressed]}>
          <Share2 size={17} color={DashboardColors.primary} />
          <Text style={styles.label}>Share code</Text>
        </Pressable>
      </View>
      {!!feedback && <Text accessibilityLiveRegion="polite" style={dashboardStyles.body}>{feedback}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...dashboardStyles.surface, gap: Spacing.sm, padding: Spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.xs },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: DashboardColors.softBlue,
  },
  label: { ...dashboardStyles.label, flexShrink: 1, color: DashboardColors.primary },
});
