import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/hooks/use-auth';
import { accountRequest } from '@/lib/account-request';

export type AccountReader<T> = (userId: string, signal: AbortSignal) => Promise<T>;

export type AccountResult<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: T; fetchedAt: number };

type Snapshot<T> = {
  userId: string;
  read: AccountReader<T>;
  result: AccountResult<T>;
  refreshing: boolean;
};

const initial = { status: 'loading' } as const;

export function useAccountQuery<T>(read: AccountReader<T>) {
  const { user } = useAuth();
  const userId = user?.id;
  const [snapshot, setSnapshot] = useState<Snapshot<T>>();
  const active = useRef<{ controller: AbortController; task: Promise<void> } | null>(null);

  const refresh = useCallback(() => {
    if (!userId) return Promise.resolve();
    if (active.current) return active.current.task;

    const controller = new AbortController();
    setSnapshot((previous) => ({
      userId,
      read,
      result: previous?.userId === userId && previous.read === read && previous.result.status === 'ready'
        ? previous.result
        : initial,
      refreshing: true,
    }));

    const task = accountRequest(controller.signal, (signal) => read(userId, signal))
      .then((data) => {
        if (controller.signal.aborted) return;
        setSnapshot({ userId, read, result: { status: 'ready', data, fetchedAt: Date.now() }, refreshing: false });
      }, () => {
        if (controller.signal.aborted) return;
        setSnapshot({ userId, read, result: { status: 'error' }, refreshing: false });
      })
      .finally(() => {
        if (active.current?.controller === controller) active.current = null;
      });
    active.current = { controller, task };
    return task;
  }, [read, userId]);

  const invalidate = useCallback(() => {
    active.current?.controller.abort();
    active.current = null;
    return refresh();
  }, [refresh]);

  useFocusEffect(useCallback(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      subscription.remove();
      active.current?.controller.abort();
      active.current = null;
    };
  }, [refresh]));

  const current = snapshot?.userId === userId && snapshot?.read === read ? snapshot : undefined;
  return { result: current?.result ?? initial, refreshing: current?.refreshing ?? false, refresh, invalidate };
}
