import { openBrowserAsync } from 'expo-web-browser';
import { Landmark } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardPageTitle, DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Config } from '@/constants/config';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Spacing } from '@/constants/theme';

export default function FundWalletScreen() {
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);

  async function openWallet() {
    if (opening) return;
    setOpening(true);
    setFailed(false);
    try {
      await openBrowserAsync(`${Config.websiteUrl}/app/wallet`);
    } catch {
      setFailed(true);
    } finally {
      setOpening(false);
    }
  }

  return (
    <DashboardScreen bottom>
      <DashboardScroll>
        <DashboardPageTitle title="Fund Wallet" back />
        <View style={styles.card}>
          <View style={dashboardStyles.iconTile}><Landmark size={21} color={DashboardColors.primary} /></View>
          <Text style={dashboardStyles.heading}>Fund on the Kingbyte website</Text>
          <Text style={dashboardStyles.body}>
            Sign in with the same Kingbyte account to see the funding options for this wallet.
          </Text>
          {failed && (
            <Text accessibilityLiveRegion="polite" style={styles.error}>Couldn’t open the Kingbyte website. Try again.</Text>
          )}
          <Button title="Open website wallet" variant="brand" size="lg" onPress={openWallet} loading={opening} />
        </View>
      </DashboardScroll>
    </DashboardScreen>
  );
}

const styles = StyleSheet.create({
  card: { ...dashboardStyles.surface, gap: Spacing.md, padding: Spacing.lg },
  error: { ...dashboardStyles.body, color: DashboardColors.danger },
});
