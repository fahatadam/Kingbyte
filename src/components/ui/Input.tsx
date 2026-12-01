import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { BrandPalette, Palette, Radius, Spacing } from '@/constants/theme';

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
      {label ? <Text style={[styles.label, auth && styles.authLabel]}>{label}</Text> : null}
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
          placeholderTextColor={auth ? '#879BB8' : Palette.textMuted}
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
  authLabel: {
    color: BrandPalette.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  authWrapper: {
    minHeight: 53,
    height: 'auto',
    borderRadius: 13,
    backgroundColor: BrandPalette.input,
    borderColor: BrandPalette.border,
  },
  authFocused: {
    borderColor: BrandPalette.cyan,
  },
  authErrorWrapper: {
    borderColor: BrandPalette.error,
  },
  authInput: {
    minWidth: 0,
    color: BrandPalette.text,
    paddingVertical: 13,
    fontSize: 16,
  },
  authErrorText: {
    color: BrandPalette.error,
    marginTop: 5,
    lineHeight: 18,
  },
  hint: {
    color: BrandPalette.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
});
