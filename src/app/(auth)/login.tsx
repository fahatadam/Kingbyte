import { Mail } from 'lucide-react-native';
import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';

import { AuthAction, AuthNotice, AuthScreen } from '@/components/auth/AuthScreen';
import { EmailVerification } from '@/components/auth/EmailVerification';
import { PasswordField } from '@/components/auth/PasswordField';
import { useAuthRequest } from '@/components/auth/use-auth-request';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BrandPalette } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { authMessages, isValidEmail, type AuthIssue } from '@/lib/auth';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState<'sign-in' | 'email' | null>(null);
  const [issue, setIssue] = useState<AuthIssue | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const { pending, run } = useAuthRequest<'sign-in'>();
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const cleanEmail = email.trim();
  const validEmail = isValidEmail(cleanEmail);
  const busy = pending !== null;

  function submit() {
    if (busy) return;

    setChecked('sign-in');
    setIssue(null);

    if (!validEmail) {
      emailRef.current?.focus();
      return;
    }
    if (!password) {
      passwordRef.current?.focus();
      return;
    }

    void run('sign-in', async () => {
      const result = await signIn(cleanEmail, password);
      setIssue(result);
      if (!result) setPassword('');
    });
  }

  function openVerification() {
    if (busy) return;

    setChecked('email');
    setIssue(null);
    if (!validEmail) {
      emailRef.current?.focus();
      return;
    }

    setPassword('');
    setVerificationEmail(cleanEmail);
  }

  if (verificationEmail) {
    return <EmailVerification email={verificationEmail} onBack={() => setVerificationEmail(null)} />;
  }

  return (
    <AuthScreen
      title="Welcome back"
      description="Sign in to manage your wallet, top-ups and bills."
      mode="login"
      busy={busy}>
      <Input
        ref={emailRef}
        appearance="auth"
        label="Email address"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="next"
        submitBehavior="submit"
        value={email}
        editable={!busy}
        error={checked && !validEmail ? 'Enter a valid email address.' : undefined}
        leftIcon={<Mail size={18} color={BrandPalette.muted} />}
        onChangeText={(value) => {
          setEmail(value);
          setIssue(null);
        }}
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        returnKeyType="go"
        value={password}
        editable={!busy}
        error={checked === 'sign-in' && !password ? 'Enter your password.' : undefined}
        onChangeText={(value) => {
          setPassword(value);
          setIssue(null);
        }}
        onSubmitEditing={submit}
      />
      {issue && <AuthNotice message={authMessages[issue]} />}
      <Button title="Sign in" variant="brand" size="lg" loading={busy} onPress={submit} />
      <AuthAction label="Verify your email" onPress={openVerification} disabled={busy} />
    </AuthScreen>
  );
}