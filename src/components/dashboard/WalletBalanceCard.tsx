import { router } from 'expo-router';
import { ArrowDownToLine, ArrowUpRight, Eye, EyeOff, Landmark, Plus, Wallet as WalletIcon } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { useDashboardSize } from './DashboardLayout';
import { authGradient } from '@/constants/auth-theme';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import type { AccountResult } from '@/hooks/use-account-query';
import type { Wallet } from '@/lib/account-api';
import { formatAccountTime, formatMoney, maskedAccountNumber } from '@/lib/account-format';

const fadeIn = FadeIn.duration(220).reduceMotion(ReduceMotion.System);
const walletShade = 'linear-gradient(90deg, rgba(2,12,52,0.72), rgba(2,12,52,0.24) 70%, rgba(2,12,52,0.11))';

const statuses: Record<Wallet['status'], string> = {
  active: 'Active',
  pending: 'Pending',
  frozen: 'Frozen',
  suspended: 'Suspended',
  closed: 'Closed',
};

const actions = [
  { label: 'Fund Wallet', icon: Plus, route: '/fund-wallet' },
  { label: 'Transfer', icon: ArrowUpRight },
  { label: 'Withdraw', icon: ArrowDownToLine },
] as const;

export function WalletBalanceCard({
  result,
  refreshing,
  visible,
  onToggle,
  onRetry,
}: {
  result: AccountResult<Wallet | null>;
  refreshing: boolean;
  visible: boolean;
  onToggle: () => void;
  onRetry: () => void;
}) {
  const { width, fontScale } = useDashboardSize();
  const wallet = result.status === 'ready' ? result.data : null;
  const balance = !refreshing && wallet ? formatMoney(wallet.balance, wallet.currency) : null;
  const maskedNumber = wallet ? maskedAccountNumber(wallet.virtual_account_number) : null;
  const loading = result.status === 'loading' || refreshing;
  const visibleBalance = visible && balance;
  const canToggle = Boolean(balance);

  return (
    <View style={styles.group}>
      <Animated.View entering={fadeIn} style={styles.shadow}>
        <View style={styles.card}>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shade]} />
          <View pointerEvents="none" style={styles.rings}>
            <View style={[styles.ring, styles.outerRing]} />
            <View style={[styles.ring, styles.middleRing]} />
            <View style={[styles.ring, styles.innerRing]} />
          </View>

          <View style={styles.cardTop}>
            <View style={styles.cardTitle}>
              <WalletIcon size={19} color={DashboardColors.white} strokeWidth={1.8} />
              <Text style={styles.walletLabel}>Wallet Balance</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={visible ? 'Hide wallet balance' : 'Show wallet balance'}
              accessibilityState={{ disabled: !canToggle }}
              disabled={!canToggle}
              onPress={onToggle}
              style={({ pressed }) => [styles.eye, pressed && styles.eyePressed, !canToggle && styles.eyeDisabled]}>
              {visible ? <EyeOff size={19} color={DashboardColors.white} /> : <Eye size={19} color={DashboardColors.white} />}
            </Pressable>
          </View>

          {loading ? (
            <View accessible accessibilityLabel="Updating wallet balance" accessibilityState={{ busy: true }} style={styles.balanceSkeleton} />
          ) : balance ? (
            <Animated.View entering={fadeIn} key={visible ? 'visible' : 'hidden'}>
              <Text
                accessibilityLabel={visibleBalance ? `Wallet balance ${visibleBalance}` : 'Wallet balance hidden'}
                style={[styles.amount, !visible && styles.mask]}>
                {visibleBalance || '••••••'}
              </Text>
            </Animated.View>
          ) : (
            <Text style={styles.unavailable}>{result.status === 'error' ? 'Balance unavailable' : 'Wallet balance unavailable'}</Text>
          )}

          {result.status === 'error' && !loading ? (
            <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          ) : (
            <View style={styles.walletDetails}>
              {wallet && (
                <View style={styles.status}>
                  <View style={[styles.statusDot, wallet.status !== 'active' && styles.inactiveDot]} />
                  <Text style={styles.detailText}>{statuses[wallet.status]} · {wallet.currency}</Text>
                </View>
              )}
              {!loading && visible && result.status === 'ready' && balance && (
                <Text style={styles.time}>Checked {formatAccountTime(result.fetchedAt)}</Text>
              )}
              {wallet && maskedNumber && (
                <View style={styles.bank}>
                  <Landmark size={14} color={DashboardColors.white} />
                  <Text style={styles.detailText}>{wallet.virtual_account_bank?.trim() || 'Virtual account'} · {maskedNumber}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </Animated.View>

      <View style={[styles.actions, width < 420 && fontScale > 1.35 && styles.stackedActions]}>
        {actions.map((action) => {
          const { label, icon: Icon } = action;
          const available = 'route' in action;
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={available ? label : `${label}, unavailable`}
              accessibilityState={{ disabled: !available }}
              disabled={!available}
              onPress={() => { if (available) router.push(action.route); }}
              style={({ pressed }) => [styles.action, pressed && dashboardStyles.pressed]}>
              <View style={[styles.actionIcon, available ? styles.fundIcon : styles.disabledIcon]}>
                <Icon size={18} color={available ? DashboardColors.white : DashboardColors.muted} strokeWidth={2} />
              </View>
              <Text style={[styles.actionText, !available && styles.disabledText]}>{label}</Text>
              {!available && <Text style={styles.actionNote}>Unavailable</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.sm },
  shadow: {
    borderRadius: Radius.xxl,
    backgroundColor: DashboardColors.primary,
    boxShadow: '0px 9px 22px rgba(16, 53, 194, 0.20)',
  },
  card: {
    ...authGradient,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    minHeight: 156,
  },
  shade: Platform.select<ViewStyle>({
    web: { backgroundImage: walletShade } as ViewStyle,
    default: { experimental_backgroundImage: walletShade },
  })!,
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.md },
  cardTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  walletLabel: { flexShrink: 1, fontSize: 15, fontWeight: '600', color: DashboardColors.white },
  eye: {
    ...dashboardStyles.center,
    backgroundColor: 'rgba(2,12,52,0.44)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: Radius.lg,
    height: 48,
    width: 48,
  },
  eyePressed: { backgroundColor: 'rgba(2,12,52,0.74)' },
  eyeDisabled: { opacity: 0.5 },
  amount: {
    fontFamily: dashboardStyles.title.fontFamily,
    fontSize: 33,
    fontWeight: '700',
    letterSpacing: -0.9,
    fontVariant: ['tabular-nums'],
    color: DashboardColors.white,
    marginVertical: Spacing.xs,
  },
  mask: { letterSpacing: 4 },
  unavailable: { ...dashboardStyles.label, color: DashboardColors.white, marginVertical: Spacing.sm },
  balanceSkeleton: {
    width: '42%',
    height: 30,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.22)',
    marginVertical: Spacing.sm,
  },
  walletDetails: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.sm },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(2,12,52,0.52)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  statusDot: { width: 6, height: 6, borderRadius: Radius.full, backgroundColor: DashboardColors.cyan },
  inactiveDot: { backgroundColor: DashboardColors.white },
  bank: { flexBasis: '100%', flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  detailText: { flexShrink: 1, color: DashboardColors.white, fontSize: 12, fontWeight: '500' },
  time: {
    fontSize: 11,
    fontWeight: '500',
    color: DashboardColors.white,
    backgroundColor: 'rgba(2,12,52,0.52)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  retry: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48 },
  retryText: { ...dashboardStyles.label, color: DashboardColors.white, textDecorationLine: 'underline' },
  rings: { width: 236, height: 236, position: 'absolute', right: -90, bottom: -125 },
  ring: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', borderRadius: Radius.full },
  outerRing: { width: 236, height: 236 },
  middleRing: { width: 194, height: 194, top: 21, left: 21 },
  innerRing: { width: 152, height: 152, top: 42, left: 42 },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  stackedActions: { flexDirection: 'column' },
  action: {
    ...dashboardStyles.surface,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 76,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
    borderRadius: Radius.lg,
  },
  actionIcon: {
    ...dashboardStyles.center,
    width: 32,
    height: 32,
    borderRadius: Radius.md,
  },
  fundIcon: { backgroundColor: DashboardColors.primary },
  disabledIcon: { backgroundColor: DashboardColors.field },
  actionText: { ...dashboardStyles.label, fontSize: 12, color: DashboardColors.primary, textAlign: 'center' },
  disabledText: { color: DashboardColors.muted },
  actionNote: { color: DashboardColors.muted, fontSize: 10, textAlign: 'center' },
});
