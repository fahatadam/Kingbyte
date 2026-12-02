import { MailQuestion } from 'lucide-react-native';
import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthPalette } from '@/constants/auth-theme';
import { authMessages, isValidEmail, requestPasswordReset, type AuthIssue } from '@/lib/auth';

import { AuthAction, AuthNotice, AuthScreen } from './AuthScreen';
import { useAuthRequest } from './use-auth-request';

type PasswordRecoveryProps = {
  email: string;
  onChangeEmail: (value: string) => void;
  onBack: () => void;
};

export function PasswordRecovery({ email, onChangeEmail, onBack }: PasswordRecoveryProps) {
  const [submitted, setSubmitted] = useState(false);
  const [issue, setIssue] = useState<AuthIssue | null>(null);
  const [sent, setSent] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const { pending, run } = useAuthRequest<'request'>();
  const busy = pending !== null;
  const cleanEmail = email.trim();
  const valid = isValidEmail(cleanEmail);

  function submit() {
    if (busy || sent) return;

    setSubmitted(true);
    setIssue(null);
    if (!valid) {
      emailRef.current?.focus();
      return;
    }

    void run('request', async () => {
      const result = await requestPasswordReset(cleanEmail);
      setIssue(result);
      setSent(!result);
    });
  }

  return (
    <AuthScreen
      title="Forgot password"
      description="Enter your email to receive password reset instructions."
      leading={<AuthAction label="Back to sign in" back onPress={onBack} disabled={busy} />}
      badge={<MailQuestion size={24} color={AuthPalette.primary} />}>
      <Input
        ref={emailRef}
        appearance="auth"
        label="Email address"
        placeholder="Email"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="go"
        value={email}
        editable={!busy}
        error={submitted && !valid ? 'Enter a valid email address.' : undefined}
        onChangeText={(value) => {
          onChangeEmail(value);
          setIssue(null);
          setSent(false);
        }}
        onSubmitEditing={submit}
      />
      {issue && <AuthNotice message={authMessages[issue]} />}
      {sent && (
        <AuthNotice
          message="If this address can receive a password reset email, follow the instructions in the message."
          tone="info"
        />
      )}
      <Button title="Send reset email" variant="brand" size="lg" onPress={submit} loading={busy} disabled={sent} />
    </AuthScreen>
  );
}