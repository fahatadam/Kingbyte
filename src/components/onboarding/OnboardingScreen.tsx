import { useFonts } from 'expo-font';
import { ArrowRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandPalette as onboardingColors } from '@/constants/theme';

import { OnboardingArtwork, type ArtworkKind } from './OnboardingArtwork';

const pages = [
  {
    artwork: 'data',
    label: 'Data and airtime',
    title: 'Connect. Top up.',
    highlight: 'Stay ahead.',
    description: 'Buy data bundles and top up airtime on MTN, Airtel, Glo and 9mobile.',
  },
  {
    artwork: 'bills',
    label: 'Electricity and cable TV',
    title: 'Pay your bills',
    highlight: 'in one place.',
    description: 'Manage electricity payments and cable TV subscriptions right from Kingbyte.',
  },
  {
    artwork: 'wallet',
    label: 'Wallet and transactions',
    title: 'Your wallet',
    highlight: 'at a glance.',
    description: 'Check your balance and keep track of your top-ups and bill payments in your transaction history.',
  },
] satisfies {
  artwork: ArtworkKind;
  label: string;
  title: string;
  highlight: string;
  description: string;
}[];

const displayFonts = { InterBold: require('@/assets/fonts/Inter-Bold.ttf') };

type OnboardingScreenProps = {
  onSignIn: () => void;
  onGetStarted: () => void;
};

export function OnboardingScreen({ onSignIn, onGetStarted }: OnboardingScreenProps) {
  const [fontsLoaded] = useFonts(displayFonts);
  const [page, setPage] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const pager = useRef<ScrollView>(null);
  const { height } = useWindowDimensions();
  const lastPage = page === pages.length - 1;
  const artworkHeight = Math.min(328, Math.max(192, Math.round(height * 0.38)));
  const titleSize = Math.min(46, Math.max(30, Math.round(pageWidth * 0.112)));
  const fontStyle = fontsLoaded && styles.displayFont;

  function alignToPage(index: number) {
    pager.current?.scrollTo({ x: index * pageWidth, animated: false });
  }

  function selectPage(index: number) {
    setPage(index);
    alignToPage(index);
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!pageWidth) return;

    const position = event.nativeEvent.contentOffset.x / pageWidth;
    const index = Math.round(position);
    if (Math.abs(position - index) < 0.025 && index >= 0 && index < pages.length) {
      setPage(index);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView style={styles.overflow} contentContainerStyle={styles.content}>
        <View style={styles.shell}>
          <View style={styles.header}>
            <View style={styles.brand}>
              <Image source={require('@/assets/images/onboarding/kingbyte.png')} style={styles.logo} />
              <Text style={[styles.brandName, fontStyle]}>Kingbyte</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding"
              onPress={onSignIn}
              style={({ pressed }) => [styles.skip, pressed && styles.pressed]}>
              <Text style={styles.skipLabel}>Skip</Text>
            </Pressable>
          </View>

          <View onLayout={({ nativeEvent }) => setPageWidth(nativeEvent.layout.width)}>
            {pageWidth > 0 && (
              <ScrollView
                horizontal
                pagingEnabled
                bounces={false}
                showsHorizontalScrollIndicator={false}
                overScrollMode="never"
                scrollEventThrottle={16}
                onScroll={handleScroll}
                onContentSizeChange={() => alignToPage(page)}
                ref={pager}
                style={styles.pager}>
                {pages.map((slide, index) => (
                  <View
                    key={slide.artwork}
                    aria-hidden={page !== index}
                    style={[styles.slide, { width: pageWidth }]}>
                    <OnboardingArtwork kind={slide.artwork} height={artworkHeight} />
                    <View style={styles.copy} accessibilityLiveRegion="polite">
                      <Text
                        accessibilityRole="header"
                        style={[
                          styles.title,
                          { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.12) },
                          fontStyle,
                        ]}>
                        {slide.title}{'\n'}
                        <Text style={styles.highlight}>{slide.highlight}</Text>
                      </Text>
                      <Text style={styles.description}>{slide.description}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          <View style={styles.footer}>
            <View style={styles.pagination}>
              {pages.map((slide, index) => (
                <Pressable
                  key={slide.artwork}
                  accessibilityRole="button"
                  accessibilityLabel={`Page ${index + 1} of ${pages.length}. ${slide.label}${page === index ? ', current page' : ''}`}
                  accessibilityState={{ selected: page === index }}
                  onPress={() => selectPage(index)}
                  style={styles.pageButton}>
                  <View style={[styles.dot, page === index && styles.activeDot]} />
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={lastPage ? onGetStarted : () => selectPage(page + 1)}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}>
              <Text style={[styles.primaryLabel, fontStyle]}>{lastPage ? 'Get started' : 'Continue'}</Text>
              <View style={styles.arrow}>
                <ArrowRight size={21} color={onboardingColors.background} />
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onSignIn}
              style={({ pressed }) => [styles.signIn, pressed && styles.pressed]}>
              <Text style={styles.signInPrompt}>
                Already have an account? <Text style={styles.signInLabel}>Sign in</Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: onboardingColors.background,
  },
  overflow: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 8,
  },
  shell: {
    width: '100%',
    maxWidth: 440,
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 14,
  },
  header: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  logo: {
    width: 42,
    height: 42,
  },
  brandName: {
    color: onboardingColors.text,
    fontWeight: '700',
    fontSize: 23,
    letterSpacing: -0.7,
    flexShrink: 1,
  },
  displayFont: {
    fontFamily: 'InterBold',
    fontWeight: 'normal',
  },
  skip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 13,
  },
  skipLabel: {
    color: onboardingColors.muted,
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
  pager: {
    flexGrow: 0,
  },
  slide: {
    gap: 22,
  },
  copy: {
    gap: 12,
  },
  title: {
    color: onboardingColors.text,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  highlight: {
    color: onboardingColors.mint,
  },
  description: {
    color: onboardingColors.muted,
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 380,
  },
  footer: {
    gap: 5,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
  },
  pageButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 8,
    backgroundColor: '#536685',
  },
  activeDot: {
    width: 25,
    backgroundColor: onboardingColors.mint,
  },
  primaryButton: {
    minHeight: 56,
    paddingHorizontal: 50,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: onboardingColors.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPressed: {
    backgroundColor: '#3DCD93',
  },
  primaryLabel: {
    flexShrink: 1,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
    color: onboardingColors.background,
  },
  arrow: {
    position: 'absolute',
    right: 17,
  },
  signIn: {
    minHeight: 44,
    paddingVertical: 7,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInPrompt: {
    color: onboardingColors.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  signInLabel: {
    color: onboardingColors.cyan,
    fontWeight: '700',
  },
});
