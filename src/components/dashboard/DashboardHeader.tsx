import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Bell, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Config } from '@/constants/config';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { greeting, profileInitials } from '@/lib/account-format';

const logo = require('@/assets/images/onboarding/kingbyte.png');

function ownedAvatarPath(path: string | null | undefined, userId: string) {
  if (!path?.startsWith(`${userId}/`)) return null;
  const segments = path.split('/');
  return segments.every((segment) => /^[\w.-]+$/.test(segment) && segment !== '.' && segment !== '..')
    ? segments.map(encodeURIComponent).join('/')
    : null;
}

export function ProfileAvatar({ large = false }: { large?: boolean }) {
  const { profile, session } = useAuth();
  const [failedPath, setFailedPath] = useState<string>();
  const initials = profileInitials(profile?.full_name);
  const path = session ? ownedAvatarPath(profile?.avatar_url, session.user.id) : null;
  const size = large ? 64 : 44;

  return (
    <View
      accessible={false}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {path && session && path !== failedPath ? (
        <Image
          source={{
            uri: `${Config.supabaseUrl}/storage/v1/object/authenticated/avatars/${path}`,
            headers: { Authorization: `Bearer ${session.access_token}`, apikey: Config.supabasePublishableKey },
          }}
          style={{ width: size, height: size }}
          contentFit="cover"
          cachePolicy="none"
          recyclingKey={path}
          onError={() => setFailedPath(path)}
        />
      ) : initials ? (
        <Text allowFontScaling={false} style={[styles.initials, large && styles.largeInitials]}>{initials}</Text>
      ) : (
        <UserRound size={large ? 28 : 18} color={DashboardColors.primary} strokeWidth={1.75} />
      )}
    </View>
  );
}

export function DashboardHeader({ unread }: { unread?: number }) {
  const { profile } = useAuth();
  const firstName = profile?.full_name?.trim().split(/\s+/, 1)[0];
  const salutation = greeting(new Date().getHours());
  const hasUnread = unread !== undefined && unread > 0;

  return (
    <View>
      <View style={styles.topBar}>
        <View accessible accessibilityLabel="Kingbyte" style={styles.wordmark}>
          <Image accessible={false} source={logo} style={styles.logo} contentFit="contain" />
          <Text style={styles.brand}>Kingbyte</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hasUnread ? `Notifications, ${unread} unread` : 'Notifications'}
            onPress={() => router.push('/notifications')}
            style={({ pressed }) => [styles.notification, pressed && dashboardStyles.pressed]}>
            <Bell size={21} strokeWidth={1.75} color={DashboardColors.navy} />
            {hasUnread && (
              <View style={styles.badge}>
                <Text allowFontScaling={false} style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.navigate('/(tabs)/profile')}
            style={({ pressed }) => [styles.avatarButton, pressed && dashboardStyles.pressed]}>
            <ProfileAvatar />
          </Pressable>
        </View>
      </View>
      <View style={styles.welcome}>
        <Text accessibilityRole="header" style={dashboardStyles.title}>
          {firstName ? `${salutation}, ${firstName}` : salutation}
        </Text>
        <Text style={dashboardStyles.body}>Welcome back to Kingbyte.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 65,
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: DashboardColors.border,
  },
  wordmark: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logo: { width: 34, height: 34, borderRadius: Radius.sm },
  brand: { ...dashboardStyles.title, fontSize: 21, flexShrink: 1, letterSpacing: -0.55 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  notification: {
    ...dashboardStyles.surface,
    ...dashboardStyles.center,
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
  },
  badge: {
    position: 'absolute',
    top: 3,
    right: 2,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderRadius: Radius.full,
    backgroundColor: DashboardColors.primary,
    borderWidth: 1,
    borderColor: DashboardColors.white,
  },
  badgeText: { color: DashboardColors.white, fontSize: 9, fontWeight: '700', includeFontPadding: false },
  avatarButton: { ...dashboardStyles.center, width: 48, height: 48, borderRadius: Radius.full },
  avatar: {
    ...dashboardStyles.center,
    overflow: 'hidden',
    backgroundColor: DashboardColors.softBlue,
    borderWidth: 1,
    borderColor: DashboardColors.pressed,
  },
  initials: { color: DashboardColors.primary, fontSize: 15, fontWeight: '700' },
  largeInitials: { fontSize: 22 },
  welcome: { gap: Spacing.xxs, paddingTop: Spacing.lg },
});
