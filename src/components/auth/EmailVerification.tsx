import { ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { AuthPalette, authBodyFont } from '@/constants/auth-theme';
import { authMessages, resendSignupCode, verifySignupCode, type AuthIssue } from '@/lib/auth';

import { AuthAction, AuthFooter, AuthNotice, AuthScreen } from './AuthScreen';
import { useAuthRequest } from './use-auth-request';

const codeLength = 6;

export function EmailVerification({ email, onBack }: { email: string; onBack: () => void }) {
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const [issue, setIssue] = useState<AuthIssue | null>(null);
  const [status, setStatus] = useState<'resent' | 'verified' | null>(null);
  const { pending, run } = useAuthRequest<'verify' | 'resend'>();
  const busy = pending !== null;
  const canVerify = code.length === codeLength && status !== 'verified';

  function verify() {
    if (busy || !canVerify) return;

    setIssue(null);
    setStatus(null);
    void run('verify', async () => {
      const result = await verifySignupCode(email, code);
      setCode('');
      setIssue(result);
      if (!result) setStatus('verified');
    });
  }

  function resend() {
    if (busy || status === 'verified') return;

    setIssue(null);
    setStatus(null);
    void run('resend', async () => {
      const result = await resendSignupCode(email);
      setIssue(result);
      if (!result) setStatus('resent');
    });
  }

  return (
    <AuthScreen
      title="Verify your email"
      description={<>Enter the 6-digit code for <Text style={styles.email}>{email}</Text>.</>}
      leading={<AuthAction label="Back" back onPress={onBack} disabled={busy} />}
      badge={<ShieldCheck size={24} color={AuthPalette.primary} />}
      footer={(
        <AuthFooter
          prompt="Didn't get a code?"
          label={pending === 'resend' ? 'Sending…' : 'Resend'}
          onPress={resend}
          disabled={busy || status === 'verified'}
        />
      )}>
      <View style={styles.codeField}>
        {Array.from({ length: codeLength }, (_, index) => (
          <View
            key={index}
            aria-hidden
            style={[
              styles.slot,
              index === 0 && styles.firstSlot,
              index === codeLength - 1 && styles.lastSlot,
              focused && index === Math.min(code.length, codeLength - 1) && styles.activeSlot,
            ]}>
            <Text style={styles.digit}>{code[index]}</Text>
          </View>
        ))}
        <TextInput
          accessibilityLabel="Verification code"
          autoComplete="one-time-code"
          keyboardType="number-pad"
          returnKeyType="go"
          autoCorrect={false}
          caretHidden
          maxLength={12}
          value={code}
          editable={!busy && status !== 'verified'}
          style={styles.codeInput}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={(value) => {
            setCode(value.replace(/[^0-9]/g, '').slice(0, codeLength));
            setIssue(null);
          }}
          onSubmitEditing={verify}
        />
      </View>
      {issue && <AuthNotice message={authMessages[issue]} />}
      {status === 'resent' && <AuthNotice message="If a code can be sent to this address, it will arrive shortly." tone="info" />}
      {status === 'verified' && <AuthNotice message="Email verified. Sign in to continue." tone="info" />}
      <Button
        title="Verify & continue"
        variant="brand"
        size="lg"
        onPress={verify}
        loading={pending === 'verify'}
        disabled={!canVerify || pending === 'resend'}
      />
      <Text style={styles.linkHint}>If you received a confirmation link, open it and then sign in.</Text>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  email: {
    color: AuthPalette.text,
    fontWeight: '500',
  },
  codeField: {
    width: '100%',
    maxWidth: 288,
    height: 48,
    alignSelf: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  slot: {
    flex: 1,
    borderColor: AuthPalette.border,
    borderWidth: 1,
    borderLeftWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstSlot: {
    borderLeftWidth: 1,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  lastSlot: {
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  activeSlot: {
    borderLeftWidth: 1,
    borderColor: AuthPalette.primary,
  },
  digit: {
    color: AuthPalette.text,
    fontFamily: authBodyFont,
    fontSize: 18,
    lineHeight: 28,
    fontVariant: ['tabular-nums'],
  },
  codeInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
  },
  linkHint: {
    color: AuthPalette.muted,
    fontFamily: authBodyFont,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});