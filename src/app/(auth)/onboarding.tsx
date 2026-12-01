import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import { completeOnboarding, hasCompletedOnboarding } from '@/lib/onboarding-preference';

export default function OnboardingRoute() {
  const [completed, setCompleted] = useState<boolean | null>(null);
  const leaving = useRef(false);

  useEffect(() => {
    let active = true;
    void hasCompletedOnboarding().then((value) => {
      if (active) setCompleted(value);
    });

    return () => {
      active = false;
    };
  }, []);

  async function finish(destination: 'login' | 'register') {
    if (leaving.current) return;

    leaving.current = true;
    await completeOnboarding();
    router.replace(destination === 'register' ? '/(auth)/register' : '/(auth)/login');
  }

  if (completed === null) return null;
  if (completed) return <Redirect href="/(auth)/login" />;

  return <OnboardingScreen onSignIn={() => finish('login')} onGetStarted={() => finish('register')} />;
}
