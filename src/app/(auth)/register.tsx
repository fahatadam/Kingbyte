import { router } from 'expo-router';
import { Mail, Phone, Tag, User } from 'lucide-react-native';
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

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [draft, setDraft] = useState(emptyDraft);
  const [submitted, setSubmitted] = useState(false);
  const [showReferral, setShowReferral] = useState(false);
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
    return (
      <EmailVerification
        email={verificationEmail}
        onBack={() => router.replace('/(auth)/login')}
      />
    );
  }

  return (
    <AuthScreen
      title="Create your account"
      description="Buy data, top up airtime and pay bills."
      mode="register"
      busy={busy}>
      <Input
        ref={fullNameRef}
        {...fieldProps('fullName')}
        appearance="auth"
        label="Full name"
        placeholder="Amina Bello"
        autoComplete="name"
        autoCapitalize="words"
        returnKeyType="next"
        submitBehavior="submit"
        leftIcon={<User size={18} color={BrandPalette.muted} />}
        onSubmitEditing={() => focus('email')}
      />
      <Input
        ref={emailRef}
        {...fieldProps('email')}
        appearance="auth"
        label="Email address"
        placeholder="you@example.com"
        autoComplete="email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="next"
        submitBehavior="submit"
        leftIcon={<Mail size={18} color={BrandPalette.muted} />}
        onSubmitEditing={() => focus('phone')}
      />
      <Input
        ref={phoneRef}
        {...fieldProps('phone')}
        appearance="auth"
        label="Phone number"
        placeholder="0801 234 5678"
        autoComplete="tel"
        keyboardType="phone-pad"
        returnKeyType="next"
        submitBehavior="submit"
        leftIcon={<Phone size={18} color={BrandPalette.muted} />}
        onSubmitEditing={() => focus('password')}
      />
      <PasswordField
        ref={passwordRef}
        {...fieldProps('password')}
        label="Password"
        placeholder="Create a password"
        hint={`Use at least ${minimumPasswordLength} characters. A longer passphrase is harder to guess.`}
        autoComplete="new-password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => focus('confirmPassword')}
      />
      <PasswordField
        ref={confirmPasswordRef}
        {...fieldProps('confirmPassword')}
        label="Confirm password"
        placeholder="Repeat your password"
        autoComplete="new-password"
        returnKeyType={showReferral ? 'next' : 'go'}
        submitBehavior={showReferral ? 'submit' : 'blurAndSubmit'}
        onSubmitEditing={showReferral ? () => focus('referralCode') : submit}
      />
      {showReferral ? (
        <Input
          ref={referralCodeRef}
          {...fieldProps('referralCode')}
          appearance="auth"
          label="Referral code (optional)"
          placeholder="Enter referral code"
          autoFocus
          autoCapitalize="characters"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="go"
          leftIcon={<Tag size={18} color={BrandPalette.muted} />}
          onSubmitEditing={submit}
        />
      ) : (
        <AuthAction label="Add a referral code" onPress={() => setShowReferral(true)} disabled={busy} />
      )}
      {issue && <AuthNotice message={authMessages[issue]} />}
      <Button title="Create account" variant="brand" size="lg" loading={busy} onPress={submit} />
    </AuthScreen>
  );
}
