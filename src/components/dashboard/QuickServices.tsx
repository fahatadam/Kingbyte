import { router } from 'expo-router';
import { ArrowUpRight, Smartphone, Tv, Wifi, Zap } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDashboardSize } from './DashboardLayout';
import { EmptyPanel, ErrorPanel, RowsSkeleton } from './DashboardStates';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import { useAccountQuery } from '@/hooks/use-account-query';
import { readServiceCategories, type ServiceId } from '@/lib/account-api';

export const services = {
  airtime: { label: 'Airtime', description: 'Mobile recharge', icon: Smartphone, route: '/airtime' },
  data: { label: 'Data', description: 'Internet bundles', icon: Wifi, route: '/data' },
  electricity: { label: 'Electricity', description: 'Meter top-ups', icon: Zap, route: '/electricity' },
  cable: { label: 'Cable TV', description: 'TV subscriptions', icon: Tv, route: '/cable' },
} as const;

export function QuickServicesGrid({ query }: { query: ReturnType<typeof useAccountQuery<ServiceId[]>> }) {
  const { width, fontScale } = useDashboardSize();
  const columns = fontScale > 1.35 && width < 420 ? 1 : width >= 540 && fontScale <= 1.25 ? 3 : 2;
  const cardWidth = Math.floor((width - Spacing.sm * (columns - 1)) / columns);
  const { result, refresh } = query;

  if (result.status === 'loading') return <RowsSkeleton label="Loading services" />;
  if (result.status === 'error') return <ErrorPanel title="Couldn’t load services" onRetry={refresh} />;
  if (!result.data.length) {
    return (
      <EmptyPanel
        title="No services available"
        description="Active Kingbyte services will appear here."
        icon={Zap}
      />
    );
  }

  return (
    <View style={styles.grid}>
      {result.data.map((id) => {
        const { label, icon: Icon, route, description } = services[id];
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`Browse ${label}`}
            onPress={() => router.push(route)}
            style={({ pressed }) => [styles.card, { width: cardWidth }, pressed && dashboardStyles.pressed]}>
            <View style={styles.cardTop}>
              <View style={[dashboardStyles.iconTile, (id === 'data' || id === 'cable') && styles.iceTile]}>
                <Icon size={20} color={DashboardColors.primary} strokeWidth={1.8} />
              </View>
              <ArrowUpRight size={16} color={DashboardColors.muted} strokeWidth={1.75} />
            </View>
            <View>
              <Text style={dashboardStyles.label}>{label}</Text>
              <Text style={styles.serviceDescription}>{description}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function useQuickServices() {
  return useAccountQuery(readServiceCategories);
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  card: { ...dashboardStyles.surface, minHeight: 104, gap: Spacing.sm, padding: Spacing.md, borderRadius: Radius.lg },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.xs },
  iceTile: { backgroundColor: '#E5F6FC' },
  serviceDescription: { ...dashboardStyles.body, fontSize: 12, lineHeight: 17 },
});
