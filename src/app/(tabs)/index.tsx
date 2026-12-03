import { useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';

import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { AccountSummary, ReferralBanner } from '@/components/dashboard/DashboardOverview';
import { QuickServicesGrid, useQuickServices } from '@/components/dashboard/QuickServices';
import { RecentTransactions } from '@/components/dashboard/TransactionList';
import { WalletBalanceCard } from '@/components/dashboard/WalletBalanceCard';
import { dashboardStyles } from '@/constants/dashboard-theme';
import { Spacing } from '@/constants/theme';
import { useAccountQuery } from '@/hooks/use-account-query';
import { useAuth } from '@/hooks/use-auth';
import { readRecentTransactions, readTransactionSummary, readUnreadCount, readWallet } from '@/lib/account-api';

export default function HomeScreen() {
  const { user } = useAuth();
  return user ? <Dashboard key={user.id} /> : null;
}

function Dashboard() {
  const { profile, refreshProfile } = useAuth();
  const wallet = useAccountQuery(readWallet);
  const recent = useAccountQuery(readRecentTransactions);
  const summary = useAccountQuery(readTransactionSummary);
  const unread = useAccountQuery(readUnreadCount);
  const services = useQuickServices();
  const [showBalance, setShowBalance] = useState(false);
  const [appState, setAppState] = useState(AppState.currentState);
  const [pulling, setPulling] = useState(false);
  const inForeground = appState !== 'background' && appState !== 'inactive';

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState);
    return () => subscription.remove();
  }, []);

  async function refreshDashboard() {
    setPulling(true);
    try {
      await Promise.all([
        wallet.refresh(), recent.refresh(), summary.refresh(), unread.refresh(), services.refresh(), refreshProfile(),
      ]);
    } finally {
      setPulling(false);
    }
  }

  return (
    <DashboardScreen>
      <DashboardScroll refreshing={pulling} onRefresh={refreshDashboard}>
        <View style={styles.content}>
          <DashboardHeader unread={unread.result.status === 'ready' ? unread.result.data : undefined} />
          <WalletBalanceCard
            result={wallet.result}
            refreshing={wallet.refreshing}
            visible={showBalance && inForeground}
            onToggle={() => setShowBalance((visible) => !visible)}
            onRetry={wallet.refresh}
          />
          <AccountSummary result={summary.result} tier={profile?.agent_tier} onRetry={summary.refresh} />
          <View style={styles.section}>
            <View style={styles.heading}>
              <Text accessibilityRole="header" style={dashboardStyles.heading}>Quick Services</Text>
              <Text style={dashboardStyles.body}>Everything you need, just a tap away.</Text>
            </View>
            <QuickServicesGrid query={services} />
          </View>
          {profile?.referral_code && <ReferralBanner />}
          <RecentTransactions result={recent.result} onRetry={recent.refresh} />
        </View>
      </DashboardScroll>
    </DashboardScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.xl },
  section: { gap: Spacing.md },
  heading: { gap: Spacing.xxs },
});
