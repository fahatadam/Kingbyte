import { AlertCircle, ReceiptText, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';

export function EmptyPanel({
  title,
  description,
  icon: Icon = ReceiptText,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
}) {
  return (
    <View style={styles.panel}>
      <View style={dashboardStyles.iconTile}>
        <Icon size={20} color={DashboardColors.primary} strokeWidth={1.75} />
      </View>
      <Text style={dashboardStyles.label}>{title}</Text>
      <Text style={[dashboardStyles.body, styles.centerText]}>{description}</Text>
    </View>
  );
}

export function ErrorPanel({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <View style={styles.panel}>
      <View style={dashboardStyles.iconTile}>
        <AlertCircle size={20} color={DashboardColors.primary} strokeWidth={1.75} />
      </View>
      <Text accessibilityLiveRegion="polite" style={[dashboardStyles.label, styles.centerText]}>{title}</Text>
      <Text style={[dashboardStyles.body, styles.centerText]}>Check your connection and try again.</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [styles.retry, pressed && dashboardStyles.pressed]}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

export function RowsSkeleton({ label }: { label: string }) {
  return (
    <View accessible accessibilityLabel={label} accessibilityState={{ busy: true }} style={dashboardStyles.surface}>
      {[0, 1, 2].map((index) => (
        <View key={index} style={[styles.row, index > 0 && styles.divider]}>
          <View style={[dashboardStyles.iconTile, styles.skeleton]} />
          <View style={styles.copy}>
            <View style={[styles.skeleton, styles.name]} />
            <View style={[styles.skeleton, styles.date]} />
          </View>
          <View style={[styles.skeleton, styles.amount]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    ...dashboardStyles.surface,
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  centerText: { textAlign: 'center' },
  retry: {
    ...dashboardStyles.center,
    minHeight: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    backgroundColor: DashboardColors.softBlue,
  },
  retryText: { ...dashboardStyles.label, color: DashboardColors.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg },
  divider: { borderTopWidth: 1, borderTopColor: DashboardColors.border },
  skeleton: { backgroundColor: DashboardColors.field, borderRadius: Radius.sm },
  copy: { flex: 1, gap: Spacing.sm },
  name: { height: 12, width: '72%' },
  date: { height: 9, width: '48%' },
  amount: { height: 11, width: '20%' },
});
