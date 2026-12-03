import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardPageTitle, DashboardScreen, DashboardScroll } from './DashboardLayout';
import { EmptyPanel, ErrorPanel, RowsSkeleton } from './DashboardStates';
import { services } from './QuickServices';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Spacing } from '@/constants/theme';
import { useAccountQuery } from '@/hooks/use-account-query';
import { readServiceProducts, type ServiceId } from '@/lib/account-api';

export function ServiceCatalogScreen({ service }: { service: ServiceId }) {
  const { label, icon: Icon } = services[service];
  const read = useCallback((_userId: string, signal: AbortSignal) => readServiceProducts(service, signal), [service]);
  const { result, refreshing, refresh } = useAccountQuery(read);

  return (
    <DashboardScreen bottom>
      <DashboardScroll refreshing={refreshing} onRefresh={refresh}>
        <DashboardPageTitle title={label} description="Mobile checkout is currently unavailable." back />
        {result.status === 'loading' && <RowsSkeleton label={`Loading ${label} listings`} />}
        {result.status === 'error' && <ErrorPanel title="Couldn’t load the service catalog" onRetry={refresh} />}
        {result.status === 'ready' && (
          result.data.length ? (
            <View style={styles.list}>
              {result.data.map(({ id, service_name }) => (
                <View key={id} style={styles.row}>
                  <View style={dashboardStyles.iconTile}><Icon size={19} color={DashboardColors.primary} /></View>
                  <Text style={styles.name}>{service_name}</Text>
                </View>
              ))}
            </View>
          ) : (
            <EmptyPanel title="No active listings" description="Listings from Kingbyte will appear here when available." icon={Icon} />
          )
        )}
      </DashboardScroll>
    </DashboardScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.sm },
  row: { ...dashboardStyles.surface, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md },
  name: { ...dashboardStyles.label, flex: 1 },
});
