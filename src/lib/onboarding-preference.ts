import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const storageKey = 'kingbyte.onboarding.complete';
let completedThisRun = false;

export async function hasCompletedOnboarding() {
  if (completedThisRun) return true;

  try {
    const value = Platform.OS === 'web'
      ? globalThis.localStorage.getItem(storageKey)
      : await SecureStore.getItemAsync(storageKey);
    return value === '1' || completedThisRun;
  } catch {
    return completedThisRun;
  }
}

export async function completeOnboarding() {
  if (completedThisRun) return;

  completedThisRun = true;
  try {
    if (Platform.OS === 'web') {
      globalThis.localStorage.setItem(storageKey, '1');
    } else {
      await SecureStore.setItemAsync(storageKey, '1');
    }
  } catch {
    // The in-memory preference still lets the user continue if storage is unavailable.
  }
}
