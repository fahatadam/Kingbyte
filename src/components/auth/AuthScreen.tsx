import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CircleAlert, Info } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthPalette, authBodyFont, authDisplayFont, authGradient } from '@/constants/auth-theme';

type AuthScreenProps = {
  title: string;
  description: ReactNode;
  leading?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

export function Wordmark({ wide = false }: { wide?: boolean }) {
  return (
    <View style={[styles.wordmark, wide && styles.wideWordmark]}>
      <Image
        aria-hidden
        source={require('@/assets/images/onboarding/kingbyte.png')}
        style={[styles.logo, wide && styles.wideLogo]}
      />
      <Text style={[styles.wordmarkLabel, wide && styles.wideWordmarkLabel]}>Kingbyte</Text>
    </View>
  );
}

export function AuthScreen({ title, description, leading, badge, footer, children }: AuthScreenProps) {
  const wide = useWindowDimensions().width >= 1024;

  return (
    <SafeAreaView style={styles.background}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <View style={[styles.layout, wide && styles.wideLayout]}>
            {wide && (
              <View style={styles.brandPanel}>
                {Platform.OS === 'web' && (
                  <>
                    <View aria-hidden style={[styles.glow, styles.topGlow]} />
                    <View aria-hidden style={[styles.glow, styles.bottomGlow]} />
                  </>
                )}
                <Wordmark wide />
                <View>
                  <Text accessibilityRole="header" style={styles.brandTitle}>Pay bills like royalty.</Text>
                  <Text style={styles.brandCopy}>
                    Instant airtime, data, electricity &amp; cable payments — backed by enterprise-grade security.
                  </Text>
                </View>
              </View>
            )}
            <View style={[styles.formPanel, wide && styles.wideFormPanel]}>
              <View style={styles.page}>
                {!wide && <View style={styles.mobileBrand}><Wordmark /></View>}
                {leading && <View style={styles.leading}>{leading}</View>}
                {badge && <View aria-hidden style={styles.badge}>{badge}</View>}
                <Text accessibilityRole="header" style={styles.title}>{title}</Text>
                <Text style={styles.description}>{description}</Text>
                <View style={styles.form}>{children}</View>
                {footer && <View style={styles.footer}>{footer}</View>}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthNotice({ message, tone = 'error' }: { message: string; tone?: 'error' | 'info' }) {
  const Icon = tone === 'error' ? CircleAlert : Info;
  const color = tone === 'error' ? AuthPalette.error : AuthPalette.primary;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.notice, tone === 'error' ? styles.errorNotice : styles.infoNotice]}>
      <View aria-hidden style={styles.noticeIcon}><Icon size={16} color={color} /></View>
      <Text style={[styles.noticeText, { color }]}>{message}</Text>
    </View>
  );
}

type ActionProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  small?: boolean;
  back?: boolean;
};

export function AuthAction({ label, onPress, disabled, small, back }: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [styles.action, (pressed || disabled) && styles.pressed]}>
      {back && <ArrowLeft size={16} color={AuthPalette.muted} />}
      <Text style={[styles.actionLabel, small && styles.smallAction, back && styles.backAction]}>{label}</Text>
    </Pressable>
  );
}

export function AuthFooter({ prompt, ...action }: ActionProps & { prompt: string }) {
  return (
    <View style={styles.footerContent}>
      <Text style={styles.footerText}>{prompt}</Text>
      <AuthAction {...action} />
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: AuthPalette.background,
  },
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  layout: {
    flexGrow: 1,
  },
  wideLayout: {
    flexDirection: 'row',
  },
  brandPanel: {
    ...authGradient,
    flex: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 48,
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
    filter: 'blur(64px)',
  },
  topGlow: {
    width: 384,
    height: 384,
    top: -128,
    right: -128,
    backgroundColor: AuthPalette.cyan,
    opacity: 0.25,
  },
  bottomGlow: {
    width: 320,
    height: 320,
    left: -80,
    bottom: 0,
    backgroundColor: AuthPalette.green,
    opacity: 0.2,
  },
  formPanel: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wideFormPanel: {
    padding: 48,
  },
  page: {
    width: '100%',
    maxWidth: 448,
  },
  mobileBrand: {
    marginBottom: 32,
  },
  wordmark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  wideWordmark: {
    gap: 12,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 14,
  },
  wideLogo: {
    width: 44,
    height: 44,
    borderRadius: 18,
  },
  wordmarkLabel: {
    color: AuthPalette.text,
    fontFamily: authDisplayFont,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '700',
  },
  wideWordmarkLabel: {
    color: AuthPalette.white,
    fontSize: 20,
  },
  brandTitle: {
    color: AuthPalette.white,
    fontFamily: authDisplayFont,
    fontSize: 48,
    lineHeight: 60,
    letterSpacing: -0.96,
    fontWeight: '700',
  },
  brandCopy: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: authBodyFont,
    fontSize: 18,
    lineHeight: 28,
    marginTop: 16,
    maxWidth: 448,
  },
  leading: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 53, 194, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    color: AuthPalette.text,
    fontFamily: authDisplayFont,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    fontWeight: '700',
    includeFontPadding: false,
  },
  description: {
    color: AuthPalette.muted,
    fontFamily: authBodyFont,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 6,
    includeFontPadding: false,
  },
  form: {
    marginTop: 24,
    gap: 12,
  },
  footer: {
    marginTop: 20,
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: 4,
  },
  footerText: {
    color: AuthPalette.muted,
    fontFamily: authBodyFont,
    fontSize: 14,
    lineHeight: 20,
  },
  action: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  actionLabel: {
    color: AuthPalette.primary,
    fontFamily: authBodyFont,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  smallAction: {
    fontSize: 12,
    lineHeight: 16,
  },
  backAction: {
    color: AuthPalette.muted,
    fontWeight: '400',
  },
  pressed: {
    opacity: 0.62,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderWidth: 1,
    borderRadius: 12,
  },
  noticeIcon: {
    marginTop: 1,
  },
  errorNotice: {
    backgroundColor: '#FEEFF1',
    borderColor: '#F2C5CB',
  },
  infoNotice: {
    backgroundColor: '#EEF3FF',
    borderColor: '#CBD8F8',
  },
  noticeText: {
    flex: 1,
    fontFamily: authBodyFont,
    fontSize: 13,
    lineHeight: 19,
  },
});
