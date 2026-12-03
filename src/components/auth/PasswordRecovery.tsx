import { openBrowserAsync } from 'expo-web-browser';
import { MailQuestion } from 'lucide-react-native';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { AuthPalette } from '@/constants/auth-theme';
import { Config } from '@/constants/config';

import { AuthAction, AuthNotice, AuthScreen } from './AuthScreen';
import { useAuthRequest } from './use-auth-request';

export function PasswordRecovery({ onBack }: { onBack: () => void }) {
  const [failed, setFailed] = useState(false);
  const { pending, run } = useAuthRequest<'open-website'>();
  const busy = pending !== null;

  function openRecovery() {
    void run('open-website', async () => {
      setFailed(false);
      try {
        await openBrowserAsync(Config.websiteUrl + '/auth');
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <AuthScreen
      title="Forgot password"
      description="Open the Kingbyte website and choose Forgot password to request a reset code."
      leading={<AuthAction label="Back to sign in" back onPress={onBack} disabled={busy} />}
      badge={<MailQuestion size={24} color={AuthPalette.primary} />}>
      {failed && <AuthNotice message="Couldn’t open the Kingbyte website. Try again." />}
      <Button title="Open Kingbyte website" variant="brand" size="lg" onPress={openRecovery} loading={busy} />
    </AuthScreen>
  );
}
