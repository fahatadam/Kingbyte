import { useFonts } from 'expo-font';
import { router } from 'expo-router';
import { CircleAlert, Info } from 'lucide-react-native';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandPalette } from '@/constants/theme';

const displayFonts = { InterBold: require('@/assets/fonts/Inter-Bold.ttf') };

type AuthScreenProps = {
  title: string;
  description: string;
  mode?: 'login' | 'register';
  busy?: boolean;
  children: ReactNode;
};

const authLinks = [
  { mode: 'login', label: 'Sign in', href: '/(auth)/login' },
  { mode: 'register', label: 'Create account', href: '/(auth)/register' },
] as const;

export function AuthScreen({ title, description, mode, busy, children }: AuthScreenProps) {
  const [fontLoaded] = useFonts(displayFonts);
  const displayFont = fontLoaded && styles.displayFont;

  return (
    <SafeAreaView style={styles.background}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <View style={styles.page}>
            <View style={styles.hero}>
              <Image
                aria-hidden
                source={require('@/assets/images/onboarding/hero-background.jpg')}
                resizeMode="cover"
                style={styles.heroImage}
              />
              <View style={styles.brand}>
                <Image aria-hidden source={require('@/assets/images/onboarding/kingbyte.png')} style={styles.logo} />
                <Text style={[styles.wordmark, displayFont]}>Kingbyte</Text>
              </View>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={[styles.title, displayFont]}>{title}</Text>
                <Text style={styles.description}>{description}</Text>
              </View>
            </View>

            <View style={styles.form}>
              {mode && (
                <View style={styles.switcher}>
                  {authLinks.map((link) => (
                    link.mode === mode ? (
                      <View key={link.mode} style={[styles.switchItem, styles.selectedItem]}>
                        <Text style={[styles.switchText, styles.selectedText]}>{link.label}</Text>
                      </View>
                    ) : (
                      <Pressable
                        key={link.mode}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: busy }}
                        disabled={busy}
                        onPress={() => router.replace(link.href)}
                        style={({ pressed }) => [styles.switchItem, (pressed || busy) && styles.pressed]}>
                        <Text style={styles.switchText}>{link.label}</Text>
                      </Pressable>
                    )
                  ))}
                </View>
              )}
              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthNotice({ message, tone = 'error' }: { message: string; tone?: 'error' | 'info' }) {
  const Icon = tone === 'error' ? CircleAlert : Info;
  const color = tone === 'error' ? BrandPalette.error : BrandPalette.cyan;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.notice, tone === 'error' ? styles.errorNotice : styles.infoNotice]}>
      <View aria-hidden style={styles.noticeIcon}><Icon size={17} color={color} /></View>
      <Text style={[styles.noticeText, { color }]}>{message}</Text>
    </View>
  );
}

export function AuthAction({ label, onPress, disabled }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.textAction, (pressed || disabled) && styles.pressed]}>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: BrandPalette.background,
  },
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    paddingVertical: 22,
  },
  page: {
    width: '100%',
    maxWidth: 456,
    gap: 14,
  },
  hero: {
    overflow: 'hidden',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BrandPalette.border,
    backgroundColor: '#10213E',
    padding: 20,
    gap: 20,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0.62,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 38,
    height: 38,
  },
  wordmark: {
    color: BrandPalette.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.55,
    flexShrink: 1,
  },
  heading: {
    gap: 7,
  },
  title: {
    color: BrandPalette.text,
    fontSize: 33,
    fontWeight: '800',
    letterSpacing: -1.05,
  },
  displayFont: {
    fontFamily: 'InterBold',
    fontWeight: 'normal',
  },
  description: {
    color: '#BDD1E9',
    fontSize: 14,
    lineHeight: 21,
  },
  form: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BrandPalette.border,
    backgroundColor: BrandPalette.surface,
    padding: 16,
    gap: 15,
  },
  switcher: {
    flexDirection: 'row',
    gap: 4,
    borderRadius: 14,
    padding: 4,
    backgroundColor: BrandPalette.input,
  },
  switchItem: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 6,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedItem: {
    backgroundColor: '#163345',
    borderColor: '#28546A',
  },
  switchText: {
    color: BrandPalette.muted,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  selectedText: {
    color: BrandPalette.cyan,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.68,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 11,
    borderWidth: 1,
    borderRadius: 12,
  },
  noticeIcon: {
    marginTop: 1,
  },
  errorNotice: {
    backgroundColor: '#321F30',
    borderColor: '#683B4D',
  },
  infoNotice: {
    backgroundColor: '#102D40',
    borderColor: '#284C65',
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  textAction: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  actionLabel: {
    color: BrandPalette.cyan,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});
