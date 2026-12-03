import { StyleSheet } from 'react-native';

import { AuthPalette, authBodyFont, authDisplayFont } from './auth-theme';
import { Radius, Spacing } from './theme';

export const DashboardColors = {
  ...AuthPalette,
  canvas: AuthPalette.background,
  surface: AuthPalette.white,
  softBlue: '#E9F0FF',
  pressed: '#DDE8FD',
  mintSurface: '#E5F5EE',
  success: '#116646',
  amberSurface: '#FFF4DC',
  warning: '#7C4609',
  redSurface: '#FCECEF',
  danger: '#A01F33',
} as const;

export const dashboardStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: DashboardColors.canvas },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 680,
    paddingBottom: Spacing.xxxl,
  },
  surface: {
    backgroundColor: DashboardColors.surface,
    borderWidth: 1,
    borderColor: DashboardColors.border,
    borderRadius: Radius.xl,
  },
  title: {
    color: DashboardColors.text,
    fontFamily: authDisplayFont,
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  heading: {
    color: DashboardColors.text,
    fontFamily: authDisplayFont,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  body: {
    color: DashboardColors.muted,
    fontFamily: authBodyFont,
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    color: DashboardColors.text,
    fontFamily: authBodyFont,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    backgroundColor: DashboardColors.softBlue,
    borderColor: DashboardColors.pressed,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DashboardColors.softBlue,
  },
  center: { alignItems: 'center', justifyContent: 'center' },
});
