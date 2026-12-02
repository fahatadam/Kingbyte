import {
  Check,
  GraduationCap,
  MessageSquareText,
  Nfc,
  ShieldCheck,
  Smartphone,
  Tv,
  Wallet,
  Wifi,
  Zap,
} from 'lucide-react-native';
import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { AuthPalette, authBodyFont, authDisplayFont, authGradient } from '@/constants/auth-theme';

const logo = require('@/assets/images/onboarding/kingbyte.png');

const services = [
  { Icon: Smartphone, label: 'Airtime' },
  { Icon: Wifi, label: 'Mobile data' },
  { Icon: Zap, label: 'Electricity' },
  { Icon: Tv, label: 'Cable TV' },
  { Icon: GraduationCap, label: 'Exam PINs' },
  { Icon: MessageSquareText, label: 'Bulk SMS' },
];

const dashboardRows = [services.slice(0, 3), services.slice(3)];
const canvasWidth = 336;
const canvasHeight = 238;

export type ArtworkKind = 'welcome' | 'services' | 'trust';

export const OnboardingArtwork = memo(function OnboardingArtwork({
  kind,
  width,
  height,
}: {
  kind: ArtworkKind;
  width: number;
  height: number;
}) {
  const scale = Math.min(1.12, (width - 12) / canvasWidth, (height - 10) / canvasHeight);

  return (
    <View aria-hidden style={[styles.stage, { height }]}>
      <View style={[styles.canvas, { transform: [{ scale }] }]}>
        {kind === 'welcome' && <WelcomeArtwork />}
        {kind === 'services' && <ServicesArtwork />}
        {kind === 'trust' && <TrustArtwork />}
      </View>
    </View>
  );
});

function WelcomeArtwork() {
  const tokenPositions = [styles.airtimeToken, styles.dataToken, styles.powerToken, styles.tvToken];

  return (
    <>
      <View style={[styles.paper, styles.paymentBacking]} />
      <View style={[styles.gradientCard, styles.paymentCard]}>
        <View style={styles.cardTop}>
          <View style={styles.cardBrand}>
            <Image source={logo} style={styles.cardLogo} />
            <Text allowFontScaling={false} style={styles.cardName}>Kingbyte</Text>
          </View>
          <Nfc size={21} color={AuthPalette.white} strokeWidth={1.7} />
        </View>
        <Text allowFontScaling={false} style={styles.paymentLabel}>Digital payments</Text>
        <View style={styles.cardAccent} />
      </View>
      {services.slice(0, 4).map(({ Icon, label }, index) => (
        <View key={label} style={[styles.paper, styles.serviceToken, tokenPositions[index]]}>
          <View style={styles.tokenFill}>
            <Icon size={20} color={AuthPalette.primary} strokeWidth={1.85} />
          </View>
        </View>
      ))}
    </>
  );
}

function ServicesArtwork() {
  return (
    <>
      <View style={[styles.paper, styles.dashboardBacking]} />
      <View style={[styles.paper, styles.dashboard]}>
        <View style={styles.dashboardHeader}>
          <View style={styles.cardBrand}>
            <Image source={logo} style={styles.dashboardLogo} />
            <Text allowFontScaling={false} style={styles.dashboardName}>Kingbyte</Text>
          </View>
          <View style={styles.dashboardWallet}>
            <Wallet size={13} color={AuthPalette.primary} strokeWidth={1.8} />
          </View>
        </View>
        <Text allowFontScaling={false} style={styles.dashboardTitle}>Quick services</Text>
        {dashboardRows.map((row) => (
          <View key={row[0].label} style={styles.dashboardRow}>
            {row.map(({ Icon, label }) => (
              <View key={label} style={styles.dashboardTile}>
                <Icon size={18} color={AuthPalette.primary} strokeWidth={1.8} />
                <Text allowFontScaling={false} style={styles.serviceLabel}>{label}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </>
  );
}

function TrustArtwork() {
  return (
    <>
      <View style={[styles.paper, styles.walletBacking]} />
      <View style={[styles.gradientCard, styles.walletCard]}>
        <View style={styles.cardBrand}>
          <Wallet size={17} color={AuthPalette.white} strokeWidth={1.8} />
          <Text allowFontScaling={false} style={styles.walletLabel}>Wallet balance</Text>
        </View>
        <Text allowFontScaling={false} style={styles.walletBalance}>₦12,500.00</Text>
        <View style={styles.walletAccent} />
      </View>
      <View style={[styles.paper, styles.shield]}>
        <View style={styles.shieldFill}>
          <ShieldCheck size={30} color={AuthPalette.primary} strokeWidth={1.75} />
        </View>
      </View>
      <View style={[styles.paper, styles.confirmation]}>
        <View style={styles.check}>
          <Check size={18} color={AuthPalette.navy} strokeWidth={2.4} />
        </View>
        <Text allowFontScaling={false} style={styles.confirmationLabel}>Payment successful</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AuthPalette.field,
    borderColor: AuthPalette.border,
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  canvas: {
    width: canvasWidth,
    height: canvasHeight,
    flexShrink: 0,
  },
  paper: {
    position: 'absolute',
    backgroundColor: AuthPalette.white,
    borderColor: AuthPalette.border,
    borderWidth: 1,
    boxShadow: '0 9px 22px rgba(2, 12, 52, 0.12)',
  },
  gradientCard: {
    ...authGradient,
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    boxShadow: '0 14px 26px rgba(2, 12, 52, 0.22)',
  },
  paymentBacking: {
    width: 208,
    height: 122,
    left: 85,
    top: 69,
    borderRadius: 18,
    transform: [{ rotate: '9deg' }],
  },
  paymentCard: {
    width: 213,
    height: 122,
    left: 62,
    top: 58,
    padding: 15,
    justifyContent: 'space-between',
    transform: [{ rotate: '-8deg' }],
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardLogo: {
    width: 27,
    height: 27,
    borderRadius: 9,
  },
  cardName: {
    color: AuthPalette.white,
    fontFamily: authDisplayFont,
    fontSize: 14,
    fontWeight: '700',
  },
  paymentLabel: {
    color: AuthPalette.white,
    fontFamily: authDisplayFont,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.35,
  },
  cardAccent: {
    position: 'absolute',
    width: 52,
    height: 2,
    right: 15,
    bottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
    borderRadius: 1,
  },
  serviceToken: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenFill: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: AuthPalette.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  airtimeToken: {
    top: 30,
    left: 22,
    transform: [{ rotate: '-12deg' }],
  },
  dataToken: {
    top: 22,
    right: 20,
    transform: [{ rotate: '10deg' }],
  },
  powerToken: {
    bottom: 23,
    left: 29,
    transform: [{ rotate: '-7deg' }],
  },
  tvToken: {
    bottom: 25,
    right: 23,
    transform: [{ rotate: '7deg' }],
  },
  dashboardBacking: {
    width: 224,
    height: 202,
    left: 63,
    top: 21,
    borderRadius: 23,
    transform: [{ rotate: '8deg' }],
  },
  dashboard: {
    width: 239,
    left: 47,
    top: 13,
    padding: 13,
    borderRadius: 22,
    gap: 8,
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomColor: AuthPalette.border,
    borderBottomWidth: 1,
  },
  dashboardLogo: {
    width: 22,
    height: 22,
    borderRadius: 7,
  },
  dashboardName: {
    color: AuthPalette.text,
    fontFamily: authDisplayFont,
    fontSize: 12,
    fontWeight: '700',
  },
  dashboardWallet: {
    width: 25,
    height: 25,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AuthPalette.field,
  },
  dashboardTitle: {
    color: AuthPalette.text,
    fontFamily: authDisplayFont,
    fontSize: 13,
    fontWeight: '700',
  },
  dashboardRow: {
    flexDirection: 'row',
    gap: 7,
  },
  dashboardTile: {
    flex: 1,
    minHeight: 53,
    borderRadius: 12,
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AuthPalette.field,
  },
  serviceLabel: {
    color: AuthPalette.text,
    fontFamily: authBodyFont,
    fontSize: 9.2,
    fontWeight: '600',
    textAlign: 'center',
  },
  walletBacking: {
    width: 212,
    height: 110,
    left: 54,
    top: 67,
    borderRadius: 18,
    transform: [{ rotate: '7deg' }],
  },
  walletCard: {
    left: 44,
    top: 51,
    width: 223,
    height: 111,
    justifyContent: 'space-between',
    padding: 15,
    transform: [{ rotate: '-5deg' }],
  },
  walletLabel: {
    color: AuthPalette.white,
    fontFamily: authBodyFont,
    fontSize: 12,
    fontWeight: '500',
  },
  walletBalance: {
    color: AuthPalette.white,
    fontFamily: authDisplayFont,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
    fontSize: 25,
    letterSpacing: -0.55,
  },
  walletAccent: {
    position: 'absolute',
    right: 17,
    top: 16,
    width: 32,
    height: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.46)',
  },
  shield: {
    width: 66,
    height: 66,
    top: 26,
    right: 19,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '8deg' }],
  },
  shieldFill: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AuthPalette.field,
  },
  confirmation: {
    left: 83,
    top: 161,
    width: 213,
    minHeight: 50,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 11,
    transform: [{ rotate: '3deg' }],
  },
  check: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 203, 118, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmationLabel: {
    flex: 1,
    color: AuthPalette.text,
    fontFamily: authBodyFont,
    fontSize: 12.5,
    fontWeight: '700',
  },
});