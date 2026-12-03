import { router } from 'expo-router';
import { ChevronRight, Gift, HelpCircle, LogOut, UserRound } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ProfileAvatar } from '@/components/dashboard/DashboardHeader';
import { DashboardPageTitle, DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { EmptyPanel, ErrorPanel, RowsSkeleton } from '@/components/dashboard/DashboardStates';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import { useAccountQuery } from '@/hooks/use-account-query';
import { useAuth } from '@/hooks/use-auth';
import { readWalletLimit } from '@/lib/account-api';
import { formatMoney } from '@/lib/account-format';

export default function ProfileScreen() {
  const { profile, profileLoading, profileError, user, refreshProfile, signOut } = useAuth();
  const limit = useAccountQuery(readWalletLimit);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const signOutPending = useRef(false);
  const walletLimit = limit.result.status === 'ready' ? limit.result.data : null;
  const dailyLimit = walletLimit?.daily_limit != null ? formatMoney(walletLimit.daily_limit, walletLimit.currency) : null;

  async function refresh() {
    setRefreshing(true);
    try {
      await Promise.all([refreshProfile(), limit.refresh()]);
    } finally {
      setRefreshing(false);
    }
  }

  async function confirmSignOut() {
    if (signOutPending.current) return;
    signOutPending.current = true;
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      Alert.alert('Couldn’t sign out', 'Check your connection and try again.');
    } finally {
      signOutPending.current = false;
      setSigningOut(false);
    }
  }

  return (
    <DashboardScreen>
      <DashboardScroll refreshing={refreshing} onRefresh={refresh}>
        <DashboardPageTitle title="Profile" description="Manage your Kingbyte account." />
        <View style={styles.content}>
          {profileLoading ? <RowsSkeleton label="Loading profile" /> : profileError ? (
            <ErrorPanel title="Couldn’t load your profile" onRetry={refreshProfile} />
          ) : profile ? (
            <View style={styles.profile}>
              <View style={styles.identity}>
                <ProfileAvatar large />
                <View style={styles.copy}>
                  <Text style={dashboardStyles.heading}>{profile.full_name?.trim() || 'Your Kingbyte account'}</Text>
                  {(profile.email || user?.email) && <Text style={dashboardStyles.body}>{profile.email || user?.email}</Text>}
                  {profile.phone && <Text style={dashboardStyles.body}>{profile.phone}</Text>}
                </View>
              </View>
              {dailyLimit && <Text style={dashboardStyles.body}>Daily wallet limit · {dailyLimit}</Text>}
            </View>
          ) : (
            <EmptyPanel icon={UserRound} title="Profile unavailable" description="Your account details will appear here when available." />
          )}
          <View style={styles.links}>
            {profile?.referral_code && (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/referrals')}
                style={({ pressed }) => [styles.row, pressed && dashboardStyles.pressed]}>
                <Gift size={20} color={DashboardColors.primary} />
                <Text style={styles.rowText}>Invite Friends</Text>
                <ChevronRight size={18} color={DashboardColors.muted} />
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => Alert.alert('Help & Support', 'Contact support@kingbyte.app for account help.')}
              style={({ pressed }) => [styles.row, pressed && dashboardStyles.pressed]}>
              <HelpCircle size={20} color={DashboardColors.primary} />
              <Text style={styles.rowText}>Help & Support</Text>
              <ChevronRight size={18} color={DashboardColors.muted} />
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: signingOut, disabled: signingOut }}
            disabled={signingOut}
            onPress={confirmSignOut}
            style={({ pressed }) => [styles.signOut, pressed && styles.signOutPressed]}>
            <LogOut size={20} color={DashboardColors.danger} />
            <Text style={styles.signOutText}>{signingOut ? 'Signing out…' : 'Sign Out'}</Text>
          </Pressable>
        </View>
      </DashboardScroll>
    </DashboardScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.md },
  profile: { ...dashboardStyles.surface, padding: Spacing.lg, gap: Spacing.md },
  identity: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  copy: { flex: 1, gap: Spacing.xxs },
  links: { ...dashboardStyles.surface, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: Spacing.md, padding: Spacing.md },
  rowText: { ...dashboardStyles.label, flex: 1 },
  signOut: { ...dashboardStyles.surface, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 56, padding: Spacing.md, borderRadius: Radius.lg },
  signOutPressed: { backgroundColor: DashboardColors.redSurface },
  signOutText: { ...dashboardStyles.label, color: DashboardColors.danger, flex: 1 },
});
