import { router } from 'expo-router';
import { ArrowRight, BadgeCheck, Gift, ReceiptText, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import type { AccountResult } from '@/hooks/use-account-query';
import type { readTransactionSummary } from '@/lib/account-api';
import { ErrorPanel, RowsSkeleton } from './DashboardStates';
import { useDashboardSize } from './DashboardLayout';

const countFormat = new Intl.NumberFormat('en-NG');

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <View style={styles.stat}>
      <Icon size={17} color={DashboardColors.primary} strokeWidth={1.8} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function AccountSummary({
  result,
  tier,
  onRetry,
}: {
  result: AccountResult<Awaited<ReturnType<typeof readTransactionSummary>>>;
  tier?: string | null;
  onRetry: () => void;
}) {
  const { width, fontScale } = useDashboardSize();
  const stackStats = width < 280 || (width < 325 && fontScale > 1.1) || (width < 420 && fontScale > 1.3);

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={dashboardStyles.heading}>Account Overview</Text>
      {result.status === 'loading' && <RowsSkeleton label="Loading account overview" />}
      {result.status === 'error' && <ErrorPanel title="Couldn’t load transaction totals" onRetry={onRetry} />}
      {(result.status === 'ready' || tier) && (
        <View style={[styles.stats, stackStats && styles.stacked]}>
          {result.status === 'ready' && (
            <>
              <Stat label="Transactions" value={countFormat.format(result.data.total)} icon={ReceiptText} />
              <Stat label="Successful" value={countFormat.format(result.data.successful)} icon={BadgeCheck} />
            </>
          )}
          {tier && <Stat label="Account tier" value={tier[0].toUpperCase() + tier.slice(1)} icon={ShieldCheck} />}
        </View>
      )}
    </View>
  );
}

export function ReferralBanner() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Invite Friends"
      onPress={() => router.push('/referrals')}
      style={({ pressed }) => [styles.referral, pressed && dashboardStyles.pressed]}>
      <View style={styles.gift}><Gift size={23} strokeWidth={1.75} color={DashboardColors.primary} /></View>
      <View style={styles.referralText}>
        <Text style={dashboardStyles.heading}>Invite Friends</Text>
        <Text style={dashboardStyles.body}>Share your Kingbyte referral code.</Text>
      </View>
      <ArrowRight size={20} color={DashboardColors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.md },
  stats: { flexDirection: 'row', gap: Spacing.sm },
  stacked: { flexDirection: 'column' },
  stat: {
    ...dashboardStyles.surface,
    flex: 1,
    minWidth: 0,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    gap: Spacing.xs,
    borderRadius: Radius.lg,
  },
  statValue: {
    color: DashboardColors.text,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  statLabel: { color: DashboardColors.muted, fontSize: 12, fontWeight: '500' },
  referral: {
    ...dashboardStyles.surface,
    backgroundColor: DashboardColors.softBlue,
    borderColor: DashboardColors.pressed,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    minHeight: 76,
  },
  gift: { ...dashboardStyles.iconTile, width: 44, height: 44, backgroundColor: DashboardColors.white },
  referralText: { flex: 1, gap: Spacing.xxs },
});
