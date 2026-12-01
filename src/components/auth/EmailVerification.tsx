import { MailCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BrandPalette } from '@/constants/theme';
import { authMessages, resendSignupCode, verifySignupCode, type AuthIssue } from '@/lib/auth';

import { AuthAction, AuthNotice, AuthScreen } from './AuthScreen';
import { useAuthRequest } from './use-auth-request';

export function EmailVerification({ email, onBack }: { email: string; onBack: () => void }) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [issue, setIssue] = useState<AuthIssue | null>(null);
  const [status, setStatus] = useState<'resent' | 'verified' | null>(null);
  const { pending, run } = useAuthRequest<'verify' | 'resend'>();
  const busy = pending !== null;

  function verify() {
    if (busy) return;
    setIssue(null);
    setStatus(null);
    if (!/^\d{6}$/.test(code)) {
      setCodeError('Enter the 6-digit code from your email.');
      return;
    }
    void run('verify', async () => {
      const result = await verifySignupCode(email, code);
      setCode('');
      setIssue(result);
      if (!result) setStatus('verified');
    });
  }

  function resend() {
    if (busy) return;
    setIssue(null);
    setStatus(null);
    setCodeError(undefined);
    void run('resend', async () => {
      const result = await resendSignupCode(email);
      setIssue(result);
      if (!result) setStatus('resent');
    });
  }

  return (
    <AuthScreen title="Check your email" description={`Enter the 6-digit code for ${email}.`}>
      <Input
        appearance="auth"
        label="Verification code"
        placeholder="000000"
        autoComplete="one-time-code"
        keyboardType="number-pad"
        returnKeyType="go"
        maxLength={6}
        value={code}
        editable={!busy}
        error={codeError}
        style={styles.code}
        leftIcon={<MailCheck size={18} color={BrandPalette.muted} />}
        onChangeText={(value) => {
          setCode(value.replace(/[^0-9]/g, ''));
          setCodeError(undefined);
          setIssue(null);
        }}
        onSubmitEditing={verify}
      />
      {issue && <AuthNotice message={authMessages[issue]} />}
      {status === 'resent' && <AuthNotice message="If a code can be sent to this address, it will arrive shortly." tone="info" />}
      {status === 'verified' && <AuthNotice message="Email verified. Sign in to continue." tone="info" />}
      <Button title="Verify email" variant="brand" size="lg" onPress={verify} loading={pending === 'verify'} disabled={pending === 'resend'} />
      <View style={styles.actions}>
        <AuthAction label={pending === 'resend' ? 'Requesting code…' : 'Resend code'} onPress={resend} disabled={busy} />
        <AuthAction label="Back to sign in" onPress={onBack} disabled={busy} />
      </View>
      <Text style={styles.linkHint}>If you received a confirmation link, open it and then sign in.</Text>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  code: {
    letterSpacing: 5,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  linkHint: {
    color: BrandPalette.muted,
    fontSize: 13,
    lineHeight: 19,
  },
});
