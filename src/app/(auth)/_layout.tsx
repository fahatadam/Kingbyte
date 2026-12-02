import { Stack } from 'expo-router';
import { AuthPalette } from '@/constants/auth-theme';
import { BrandPalette } from '@/constants/theme';

const authOptions = { contentStyle: { backgroundColor: AuthPalette.background } };

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BrandPalette.background },
        animation: 'fade',
      }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="login" options={authOptions} />
      <Stack.Screen name="register" options={authOptions} />
    </Stack>
  );
}
