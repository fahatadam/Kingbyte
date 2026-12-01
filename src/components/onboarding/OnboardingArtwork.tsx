import { ReceiptText, Tv, Wallet, Wifi, Zap } from 'lucide-react-native';
import { Image, StyleSheet, Text, View } from 'react-native';

export const onboardingColors = {
  background: '#080F1F',
  text: '#F4F8FF',
  muted: '#A4B4CC',
  mint: '#54E4A8',
  cyan: '#69DCF5',
} as const;

const carriers = [
  { name: 'MTN', image: require('@/assets/images/onboarding/mtn.png') },
  { name: 'Airtel', image: require('@/assets/images/onboarding/airtel.png') },
  { name: 'Glo', image: require('@/assets/images/onboarding/glo.png') },
  { name: '9mobile', image: require('@/assets/images/onboarding/9mobile.png') },
];

export type ArtworkKind = 'data' | 'bills' | 'wallet';

export function OnboardingArtwork({ kind, height }: { kind: ArtworkKind; height: number }) {
  const orbitSize = height * 0.87;

  return (
    <View aria-hidden style={[styles.artwork, { height }]}>
      <Image
        source={require('@/assets/images/onboarding/hero-background.jpg')}
        resizeMode="cover"
        style={styles.backdrop}
      />
      <View style={[styles.orbit, { width: orbitSize, height: orbitSize }]} />
      <View style={[styles.orbit, { width: orbitSize * 1.22, height: orbitSize * 1.22 }]} />

      {kind === 'data' && <DataArtwork />}
      {kind === 'bills' && <BillsArtwork />}
      {kind === 'wallet' && <WalletArtwork />}
    </View>
  );
}

function DataArtwork() {
  return (
    <View style={styles.artworkContent}>
      <View style={[styles.card, styles.dataCard]}>
        <View style={styles.cardHeading}>
          <View style={styles.iconTile}>
            <Wifi color={onboardingColors.cyan} size={22} />
          </View>
          <Text allowFontScaling={false} style={styles.cardLabel}>Data bundle</Text>
        </View>
        <View style={styles.dataAmountRow}>
          <Text allowFontScaling={false} style={styles.dataAmount}>
            5<Text style={styles.dataUnit}> GB</Text>
          </Text>
          <View style={styles.signal}>
            {[8, 14, 20, 26].map((barHeight) => (
              <View key={barHeight} style={[styles.signalBar, { height: barHeight }]} />
            ))}
          </View>
        </View>
      </View>
      <View style={styles.carrierStrip}>
        {carriers.map((carrier) => (
          <Image key={carrier.name} source={carrier.image} style={styles.carrierLogo} />
        ))}
      </View>
    </View>
  );
}

const billTypes = [
  { name: 'Electricity', Icon: Zap, color: onboardingColors.mint },
  { name: 'Cable TV', Icon: Tv, color: onboardingColors.cyan },
];

function BillsArtwork() {
  return (
    <View style={styles.artworkContent}>
      {billTypes.map(({ name, Icon, color }) => (
        <View key={name} style={[styles.card, styles.billCard]}>
          <View style={styles.iconTile}>
            <Icon color={color} size={22} />
          </View>
          <Text allowFontScaling={false} style={styles.billLabel}>{name}</Text>
          <View style={[styles.billDot, { backgroundColor: color }]} />
        </View>
      ))}
    </View>
  );
}

function WalletArtwork() {
  return (
    <View style={styles.artworkContent}>
      <View style={[styles.card, styles.walletCard]}>
        <View style={styles.walletOrbit} />
        <View style={[styles.walletOrbit, styles.walletOrbitInner]} />
        <View style={styles.walletHeading}>
          <Text allowFontScaling={false} style={styles.cardLabel}>Wallet balance</Text>
          <Wallet color={onboardingColors.cyan} size={21} />
        </View>
        <Text allowFontScaling={false} style={styles.walletAmount}>₦5,000.00</Text>
      </View>
      <View style={styles.receipt}>
        <ReceiptText color={onboardingColors.mint} size={17} />
        <Text allowFontScaling={false} style={styles.cardLabel}>Transaction history</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  artwork: {
    pointerEvents: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 26,
    borderColor: '#223653',
    borderWidth: 1,
    backgroundColor: '#101D36',
  },
  backdrop: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  orbit: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(117, 191, 233, 0.21)',
  },
  artworkContent: {
    width: '76%',
    maxWidth: 248,
    gap: 12,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#35577B',
    borderRadius: 20,
    boxShadow: '0 12px 26px rgba(0, 7, 22, 0.43)',
  },
  dataCard: {
    backgroundColor: '#102747',
    padding: 16,
    transform: [{ rotate: '-5deg' }],
  },
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#194365',
  },
  cardLabel: {
    color: '#ADCDE9',
    fontSize: 13,
    fontWeight: '600',
  },
  dataAmountRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  dataAmount: {
    fontSize: 38,
    fontWeight: '800',
    color: onboardingColors.text,
  },
  dataUnit: {
    fontSize: 23,
    color: onboardingColors.cyan,
  },
  signal: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  signalBar: {
    width: 5,
    borderRadius: 3,
    backgroundColor: onboardingColors.mint,
  },
  carrierStrip: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#0B172B',
    borderColor: '#2B425E',
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 8,
    boxShadow: '0 8px 22px rgba(0, 7, 22, 0.46)',
  },
  carrierLogo: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#F8FAFC',
  },
  billCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#122848',
  },
  billLabel: {
    color: onboardingColors.text,
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  billDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  walletCard: {
    overflow: 'hidden',
    backgroundColor: '#145291',
    padding: 16,
  },
  walletHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  walletOrbit: {
    position: 'absolute',
    right: -38,
    top: 4,
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1,
    borderColor: 'rgba(155, 223, 255, 0.25)',
  },
  walletOrbitInner: {
    right: -54,
    top: 17,
  },
  walletAmount: {
    color: onboardingColors.text,
    fontSize: 29,
    fontWeight: '800',
    marginTop: 8,
  },
  receipt: {
    backgroundColor: '#0B172B',
    borderColor: '#2B425E',
    borderWidth: 1,
    borderRadius: 15,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
