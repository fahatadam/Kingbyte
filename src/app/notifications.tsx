import { Bell, CircleCheck } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardPageTitle, DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { EmptyPanel, ErrorPanel, RowsSkeleton } from '@/components/dashboard/DashboardStates';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Spacing } from '@/constants/theme';
import { useAccountQuery } from '@/hooks/use-account-query';
import { useAuth } from '@/hooks/use-auth';
import { markNotificationRead, readNotifications } from '@/lib/account-api';
import { formatAccountDate } from '@/lib/account-format';
import { accountRequest } from '@/lib/account-request';

export default function NotificationsScreen() {
  const { user } = useAuth();
  return user ? <Notifications key={user.id} userId={user.id} /> : null;
}

function Notifications({ userId }: { userId: string }) {
  const { result, refresh, refreshing, invalidate } = useAccountQuery(readNotifications);
  const request = useRef<AbortController | null>(null);
  const [pendingId, setPendingId] = useState<string>();
  const [failedId, setFailedId] = useState<string>();

  useEffect(() => () => request.current?.abort(), []);

  async function markRead(id: string) {
    if (request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setPendingId(id);
    setFailedId(undefined);
    try {
      await accountRequest(controller.signal, (signal) => markNotificationRead(userId, id, signal));
      if (controller.signal.aborted) return;
      await invalidate();
    } catch {
      if (!controller.signal.aborted) setFailedId(id);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPendingId(undefined);
    }
  }

  return (
    <DashboardScreen bottom>
      <DashboardScroll refreshing={refreshing} onRefresh={refresh}>
        <DashboardPageTitle title="Notifications" description="Updates about your Kingbyte account." back />
        {result.status === 'loading' && <RowsSkeleton label="Loading notifications" />}
        {result.status === 'error' && <ErrorPanel title="Couldn’t load notifications" onRetry={refresh} />}
        {result.status === 'ready' && (
          result.data.length ? (
            <View style={styles.list}>
              {result.data.map(({ id, title, body, created_at, read_at }) => (
                <View key={id} style={styles.item}>
                  <View style={dashboardStyles.iconTile}>
                    {read_at ? <CircleCheck size={18} color={DashboardColors.muted} /> : <Bell size={18} color={DashboardColors.primary} />}
                  </View>
                  <View style={styles.copy}>
                    <Text style={dashboardStyles.label}>{title}</Text>
                    {body && <Text style={dashboardStyles.body}>{body}</Text>}
                    <Text style={styles.date}>{formatAccountDate(created_at)}</Text>
                    {!read_at && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Mark ${title} as read`}
                        accessibilityState={{ busy: pendingId === id, disabled: Boolean(pendingId) }}
                        disabled={Boolean(pendingId)}
                        onPress={() => markRead(id)}
                        style={({ pressed }) => [styles.mark, pressed && dashboardStyles.pressed]}>
                        <Text style={styles.markLabel}>{pendingId === id ? 'Updating…' : 'Mark as read'}</Text>
                      </Pressable>
                    )}
                    {failedId === id && (
                      <Text accessibilityLiveRegion="polite" style={styles.error}>Couldn’t update. Try again.</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <EmptyPanel icon={Bell} title="No notifications yet" description="New account updates will appear here." />
          )
        )}
      </DashboardScroll>
    </DashboardScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.sm },
  item: { ...dashboardStyles.surface, flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, padding: Spacing.md },
  copy: { flex: 1, gap: Spacing.xxs },
  date: { fontSize: 12, color: DashboardColors.muted, marginTop: Spacing.xs },
  mark: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48, paddingHorizontal: Spacing.xs },
  markLabel: { ...dashboardStyles.label, color: DashboardColors.primary },
  error: { ...dashboardStyles.body, color: DashboardColors.danger },
});
