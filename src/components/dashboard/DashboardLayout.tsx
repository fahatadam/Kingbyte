import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';

export function useDashboardSize() {
  const { width, fontScale } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const available = Math.min(680, width - left - right);
  const padding = available < 370 ? Spacing.lg : Spacing.xl;
  return { padding, width: available - padding * 2, fontScale };
}

export function DashboardScreen({ children, bottom = false }: { children: ReactNode; bottom?: boolean }) {
  return (
    <SafeAreaView
      edges={bottom ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}
      style={dashboardStyles.screen}>
      <StatusBar style="dark" />
      {children}
    </SafeAreaView>
  );
}

export function DashboardScroll({
  children,
  refreshing = false,
  onRefresh,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const { padding } = useDashboardSize();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[dashboardStyles.content, { paddingHorizontal: padding }]}
      refreshControl={onRefresh ? (
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[DashboardColors.primary]}
          tintColor={DashboardColors.primary}
        />
      ) : undefined}>
      {children}
    </ScrollView>
  );
}

export function DashboardPageTitle({
  title,
  description,
  back = false,
}: {
  title: string;
  description?: string;
  back?: boolean;
}) {
  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  return (
    <View style={styles.heading}>
      {back && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={goBack}
          style={({ pressed }) => [styles.back, pressed && dashboardStyles.pressed]}>
          <ArrowLeft size={21} color={DashboardColors.navy} />
        </Pressable>
      )}
      <View style={styles.headingCopy}>
        <Text accessibilityRole="header" style={dashboardStyles.title}>{title}</Text>
        {description && <Text style={dashboardStyles.body}>{description}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  headingCopy: { flex: 1, gap: Spacing.xs },
  back: {
    ...dashboardStyles.center,
    ...dashboardStyles.surface,
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
  },
});
