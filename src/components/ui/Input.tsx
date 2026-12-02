import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { AuthPalette, authBodyFont } from '@/constants/auth-theme';
import { Palette, Radius, Spacing } from '@/constants/theme';

interface InputProps extends TextInputProps {
  ref?: React.Ref<TextInput>;
  appearance?: 'default' | 'auth';
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function Input({
  ref,
  appearance = 'default',
  label,
  hint,
  error,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const auth = appearance === 'auth';

  return (
    <View style={[styles.container, auth && styles.authContainer, containerStyle]}>
      {label && !auth ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrapper,
          auth && styles.authWrapper,
          isFocused && (auth ? styles.authFocused : styles.focused),
          Boolean(error) && (auth ? styles.authErrorWrapper : styles.errorWrapper),
        ]}>
        {leftIcon ? <View aria-hidden style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error || hint}
          placeholderTextColor={auth ? AuthPalette.placeholder : Palette.textMuted}
          underlineColorAndroid={auth ? 'transparent' : undefined}
          style={[styles.input, auth && styles.authInput, style]}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.errorText, auth && styles.authErrorText]}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: Palette.textSecondary,
    marginBottom: Spacing.xs,
  },
  inputWrapper: {
    height: 50,
    backgroundColor: Palette.midnightSlate,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  focused: {
    borderColor: Palette.royalBlue,
  },
  errorWrapper: {
    borderColor: Palette.danger,
  },
  input: {
    flex: 1,
    color: Palette.white,
    fontSize: 15,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  rightIcon: {
    marginLeft: Spacing.sm,
  },
  errorText: {
    fontSize: 12,
    color: Palette.danger,
    marginTop: Spacing.xxs,
  },
  authContainer: {
    marginBottom: 0,
  },
  authWrapper: {
    minHeight: 44,
    height: 'auto',
    paddingHorizontal: 15,
    borderRadius: 18,
    backgroundColor: AuthPalette.field,
    borderColor: 'transparent',
  },
  authFocused: {
    boxShadow: `0 0 0 2px ${AuthPalette.focus}`,
  },
  authErrorWrapper: {
    borderColor: AuthPalette.error,
  },
  authInput: {
    minWidth: 0,
    color: AuthPalette.text,
    paddingVertical: 9,
    fontFamily: authBodyFont,
    fontSize: 14,
    lineHeight: 20,
  },
  authErrorText: {
    color: AuthPalette.error,
    fontFamily: authBodyFont,
    marginTop: 5,
    lineHeight: 18,
  },
  hint: {
    color: AuthPalette.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
});
