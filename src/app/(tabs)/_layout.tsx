import { Tabs } from 'expo-router';
import { Grid2X2, House, ReceiptText, UserRound, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius } from '@/constants/theme';

const tabs = [
  { name: 'index', title: 'Home', icon: House },
  { name: 'services', title: 'Services', icon: Grid2X2 },
  { name: 'transactions', title: 'Transactions', icon: ReceiptText },
  { name: 'profile', title: 'Profile', icon: UserRound },
] as const;

function TabIcon({ icon: Icon, focused }: { icon: LucideIcon; focused: boolean }) {
  return (
    <View style={[styles.icon, focused && styles.selected]}>
      <Icon size={20} color={focused ? DashboardColors.primary : DashboardColors.muted} strokeWidth={focused ? 2.25 : 1.75} />
    </View>
  );
}

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        sceneStyle: dashboardStyles.screen,
        tabBarActiveTintColor: DashboardColors.primary,
        tabBarInactiveTintColor: DashboardColors.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: [styles.bar, { height: 61 + bottom }],
      }}>
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ focused }) => <TabIcon icon={icon} focused={focused} />,
            tabBarLabel: ({ color, focused }) => (
              <Text maxFontSizeMultiplier={width < 360 ? 1 : 1.15} style={[styles.label, { color }, focused && styles.activeLabel]}>
                {title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: DashboardColors.white, borderTopColor: DashboardColors.border, borderTopWidth: 1 },
  icon: { ...dashboardStyles.center, borderRadius: Radius.full, width: 48, height: 28 },
  selected: { backgroundColor: DashboardColors.softBlue },
  label: { fontSize: 11, fontWeight: '500', textAlign: 'center' },
  activeLabel: { fontWeight: '700' },
});
