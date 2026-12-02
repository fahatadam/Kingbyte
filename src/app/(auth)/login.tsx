import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';

import { AuthAction, AuthFooter, AuthNotice, AuthScreen } from '@/components/auth/AuthScreen';
import { EmailVerification } from '@/components/auth/EmailVerification';
import { PasswordField } from '@/components/auth/PasswordField';
import { PasswordRecovery } from '@/components/auth/PasswordRecovery';
import { useAuthRequest } from '@/components/auth/use-auth-request';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/use-auth';
import { authMessages, isValidEmail, type AuthIssue } from '@/lib/auth';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState<'sign-in' | 'email' | null>(null);
  const [issue, setIssue] = useState<AuthIssue | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(false);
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

  if (recovering) {
    return <PasswordRecovery email={email} onChangeEmail={setEmail} onBack={() => setRecovering(false)} />;
  }

  return (
    <AuthScreen
      title="Welcome back"
      description="Sign in to manage your wallet & transactions."
      footer={(
        <AuthFooter
          prompt="New to Kingbyte?"
          label="Create one"
          disabled={busy}
          onPress={() => router.replace('/(auth)/register')}
        />
      )}>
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
        returnKeyType="next"
        submitBehavior="submit"
        value={email}
        editable={!busy}
        error={checked && !validEmail ? 'Enter a valid email address.' : undefined}
        onChangeText={(value) => {
          setEmail(value);
          setIssue(null);
        }}
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        label="Password"
        placeholder="Password (min 8)"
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
      <View style={styles.forgot}>
        <AuthAction
          label="Forgot password?"
          small
          disabled={busy}
          onPress={() => {
            setPassword('');
            setIssue(null);
            setChecked(null);
            setRecovering(true);
          }}
        />
      </View>
      {issue && <AuthNotice message={authMessages[issue]} />}
      {issue === 'credentials' && <AuthAction label="Verify your email" onPress={openVerification} disabled={busy} />}
      <Button title="Sign in" variant="brand" size="lg" loading={busy} onPress={submit} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  forgot: {
    minHeight: 24,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
