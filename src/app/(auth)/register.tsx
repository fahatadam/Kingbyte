import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type TextInput } from 'react-native';

import { AuthFooter, AuthNotice, AuthScreen } from '@/components/auth/AuthScreen';
import { EmailVerification } from '@/components/auth/EmailVerification';
import { PasswordField } from '@/components/auth/PasswordField';
import { useAuthRequest } from '@/components/auth/use-auth-request';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthPalette, authBodyFont } from '@/constants/auth-theme';
import { useAuth } from '@/hooks/use-auth';
import {
  authMessages,
  minimumPasswordLength,
  validateRegistration,
  type AuthIssue,
  type RegistrationDraft,
} from '@/lib/auth';

const emptyDraft: RegistrationDraft = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  referralCode: '',
};

type Field = keyof RegistrationDraft;

const strength = [
  { label: 'Too weak', color: '#EE0F1F' },
  { label: 'Weak', color: '#EE0F1F' },
  { label: 'Fair', color: '#FF6900' },
  { label: 'Good', color: '#F0B100' },
  { label: 'Strong', color: '#00C951' },
];

function PasswordStrength({ password }: { password: string }) {
  const meetsMinimum = password.length >= minimumPasswordLength;
  const score = meetsMinimum
    ? 1 + Number(/[a-z]/.test(password) && /[A-Z]/.test(password))
      + Number(/\d/.test(password)) + Number(/[^a-zA-Z0-9]/.test(password))
    : 1;

  return (
    <View style={styles.strength}>
      <View aria-hidden style={styles.strengthTrack}>
        {strength.slice(1).map(({ label }, index) => (
          <View
            key={label}
            style={[styles.strengthBar, index < score && { backgroundColor: strength[score].color }]}
          />
        ))}
      </View>
      <Text style={styles.strengthNote}>
        Strength: <Text style={styles.strengthLabel}>{strength[score].label}</Text>
        {' — use 8+ chars, upper & lower case, numbers and symbols.'}
      </Text>
    </View>
  );
}

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [draft, setDraft] = useState(emptyDraft);
  const [submitted, setSubmitted] = useState(false);
  const [issue, setIssue] = useState<AuthIssue | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const fullNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
  const referralCodeRef = useRef<TextInput>(null);
  const { pending, run } = useAuthRequest<'register'>();
  const busy = pending !== null;
  const { errors, registration } = validateRegistration(draft);

  function fieldProps(name: Field) {
    return {
      value: draft[name],
      editable: !busy,
      error: submitted ? errors[name] : undefined,
      onChangeText: (value: string) => {
        setDraft((current) => ({ ...current, [name]: value }));
        setIssue(null);
      },
    };
  }

  function focus(name: Field) {
    const inputRefs = {
      fullName: fullNameRef,
      email: emailRef,
      phone: phoneRef,
      password: passwordRef,
      confirmPassword: confirmPasswordRef,
      referralCode: referralCodeRef,
    };
    inputRefs[name].current?.focus();
  }

  function submit() {
    if (busy) return;

    setSubmitted(true);
    setIssue(null);
    const firstError = Object.keys(errors)[0] as Field | undefined;
    if (firstError) {
      focus(firstError);
      return;
    }

    void run('register', async () => {
      const result = await signUp(registration);
      if (result.status === 'error') {
        setIssue(result.issue);
        return;
      }

      setDraft(emptyDraft);
      setSubmitted(false);
      if (result.status === 'verify-email') setVerificationEmail(registration.email);
    });
  }

  if (verificationEmail) {
    return <EmailVerification email={verificationEmail} onBack={() => setVerificationEmail(null)} />;
  }

  return (
    <AuthScreen
      title="Create your account"
      description="Start in under a minute. We'll email you a 6-digit verification code."
      footer={(
        <AuthFooter
          prompt="Already have an account?"
          label="Sign in"
          disabled={busy}
          onPress={() => router.replace('/(auth)/login')}
        />
      )}>
      <Input
        ref={fullNameRef}
        {...fieldProps('fullName')}
        appearance="auth"
        label="Full name"
        placeholder="Full name"
        autoComplete="name"
        autoCapitalize="words"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => focus('phone')}
      />
      <Input
        ref={phoneRef}
        {...fieldProps('phone')}
        appearance="auth"
        label="Phone number"
        placeholder="Phone (08012345678)"
        autoComplete="tel"
        keyboardType="phone-pad"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => focus('email')}
      />
      <Input
        ref={emailRef}
        {...fieldProps('email')}
        appearance="auth"
        label="Email address"
        placeholder="Email"
        autoComplete="email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => focus('password')}
      />
      <PasswordField
        ref={passwordRef}
        {...fieldProps('password')}
        label="Password"
        placeholder="Password (min 8)"
        autoComplete="new-password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => focus('confirmPassword')}
      />
      {draft.password ? <PasswordStrength password={draft.password} /> : null}
      <PasswordField
        ref={confirmPasswordRef}
        {...fieldProps('confirmPassword')}
        label="Confirm password"
        placeholder="Confirm password"
        autoComplete="new-password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => focus('referralCode')}
      />
      <Input
        ref={referralCodeRef}
        {...fieldProps('referralCode')}
        appearance="auth"
        label="Referral code (optional)"
        placeholder="Referral code (optional)"
        autoCapitalize="characters"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="go"
        style={styles.referral}
        onSubmitEditing={submit}
      />
      {issue && <AuthNotice message={authMessages[issue]} />}
      <Button title="Send verification code" variant="brand" size="lg" loading={busy} onPress={submit} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  strength: {
    gap: 4,
  },
  strengthTrack: {
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: AuthPalette.field,
  },
  strengthNote: {
    color: AuthPalette.muted,
    fontFamily: authBodyFont,
    fontSize: 12,
    lineHeight: 16,
  },
  strengthLabel: {
    color: AuthPalette.text,
    fontWeight: '500',
  },
  referral: {
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
});