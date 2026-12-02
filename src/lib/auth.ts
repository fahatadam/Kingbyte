import { isAuthError, isAuthRetryableFetchError, type AuthError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

export const minimumPasswordLength = 8;

export const authMessages = {
  credentials: 'Unable to sign in. Check your email and password, or verify your email if you just signed up.',
  registration: 'Unable to create your account. Check your details and try again.',
  weakPassword: 'Choose a stronger password. Try a longer passphrase.',
  code: 'That code is invalid or expired. Check the code or request a new one.',
  resend: 'Unable to send a code right now. Try again in a moment.',
  recovery: 'Unable to request password reset instructions. Try again in a moment.',
  rateLimit: 'Too many attempts. Wait a moment before trying again.',
  unavailable: 'Kingbyte could not complete the request. Check your connection and try again.',
} as const;

export type AuthIssue = keyof typeof authMessages;

export type RegistrationDraft = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  referralCode: string;
};

type Registration = Omit<RegistrationDraft, 'confirmPassword'>;
type RegistrationResult =
  | { status: 'signed-in' | 'verify-email' }
  | { status: 'error'; issue: AuthIssue };

export function isValidEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateRegistration(draft: RegistrationDraft) {
  const fullName = draft.fullName.trim();
  const email = draft.email.trim();
  const phone = draft.phone.trim().replace(/[\s()-]/g, '').replace(/^\+?234(?=\d{10}$)/, '0');
  const referralCode = draft.referralCode.replace(/\s/g, '').toUpperCase();
  const { password, confirmPassword } = draft;
  const errors: Partial<Record<keyof RegistrationDraft, string>> = {};

  if (!fullName || fullName.length > 100) errors.fullName = 'Enter your full name.';
  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!/^0[789]\d{9}$/.test(phone)) errors.phone = 'Enter a valid Nigerian mobile number.';
  if (password.length < minimumPasswordLength || !password.trim()) {
    errors.password = `Use at least ${minimumPasswordLength} characters.`;
  }
  if (!confirmPassword || password !== confirmPassword) {
    errors.confirmPassword = 'Enter the same password again.';
  }
  if (referralCode && !/^[A-Z0-9-]{1,16}$/.test(referralCode)) {
    errors.referralCode = 'Enter up to 16 letters, numbers or hyphens.';
  }

  const registration: Registration = { fullName, email, phone, password, referralCode };
  return { errors, registration };
}

function classifyAuthError(error: unknown, fallback: AuthIssue): AuthIssue {
  if (!isAuthError(error) || isAuthRetryableFetchError(error) || (error.status ?? 0) >= 500) {
    return 'unavailable';
  }
  if (error.status === 429 || error.code === 'over_request_rate_limit' || error.code === 'over_email_send_rate_limit') {
    return 'rateLimit';
  }
  return fallback;
}

async function requestAuth(
  request: () => Promise<{ error: AuthError | null }>,
  fallback: AuthIssue,
): Promise<AuthIssue | null> {
  try {
    const { error } = await request();
    return error ? classifyAuthError(error, fallback) : null;
  } catch (error) {
    return classifyAuthError(error, fallback);
  }
}

export function signIn(email: string, password: string) {
  return requestAuth(() => supabase.auth.signInWithPassword({ email, password }), 'credentials');
}

export function requestPasswordReset(email: string) {
  return requestAuth(async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error: error?.code === 'user_not_found' ? null : error };
  }, 'recovery');
}

export async function signUp({ email, password, fullName, phone, referralCode }: Registration): Promise<RegistrationResult> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone, referral_code: referralCode || undefined } },
    });

    if (!error) return { status: data.session ? 'signed-in' : 'verify-email' };
    if (error.code === 'email_exists' || error.code === 'user_already_exists') {
      return { status: 'verify-email' };
    }
    return {
      status: 'error',
      issue: classifyAuthError(error, error.code === 'weak_password' ? 'weakPassword' : 'registration'),
    };
  } catch (error) {
    return { status: 'error', issue: classifyAuthError(error, 'registration') };
  }
}

export function verifySignupCode(email: string, code: string) {
  return requestAuth(() => supabase.auth.verifyOtp({ email, token: code, type: 'signup' }), 'code');
}

export async function resendSignupCode(email: string): Promise<AuthIssue | null> {
  try {
    const { error } = await supabase.auth.resend({ email, type: 'signup' });
    if (!error || error.code === 'user_not_found' || error.code === 'email_exists' || error.code === 'user_already_exists') {
      return null;
    }
    return classifyAuthError(error, 'resend');
  } catch (error) {
    return classifyAuthError(error, 'resend');
  }
}
