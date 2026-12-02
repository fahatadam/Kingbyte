import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark } from '@/components/auth/AuthScreen';
import { Button } from '@/components/ui/Button';
import { AuthPalette, authBodyFont, authDisplayFont } from '@/constants/auth-theme';

import { OnboardingArtwork, type ArtworkKind } from './OnboardingArtwork';

const slides = [
  {
    artwork: 'welcome',
    label: 'Welcome to Kingbyte',
    title: 'Rule Your',
    accent: 'Digital World.',
    description:
      'Welcome to Kingbyte, your all-in-one platform for seamless digital payments. Enjoy a smarter and easier way to manage your everyday digital services.',
  },
  {
    artwork: 'services',
    label: 'Everything You Need, One Platform',
    title: 'Your Everyday',
    accent: 'Payments, Simplified.',
    description:
      'From airtime and data subscriptions to electricity bills, cable TV, and exam PINs, access all your essential digital services in one convenient place.',
  },
  {
    artwork: 'trust',
    label: 'Secure, Fast and Reliable',
    title: 'Payments You',
    accent: 'Can Trust.',
    description:
      'Enjoy convenient transactions, secure wallet funding, and reliable digital payments. Kingbyte makes managing your digital lifestyle easier and safer.',
  },
] satisfies {
  artwork: ArtworkKind;
  label: string;
  title: string;
  accent: string;
  description: string;
}[];

const lastSlide = slides.length - 1;
const nativeDriver = Platform.OS !== 'web';

export function OnboardingScreen({ onFinish }: { onFinish: () => void }) {
  const [page, setPage] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [scrollPosition] = useState(() => new Animated.Value(0));
  const pager = useRef<ScrollView>(null);
  const currentPage = useRef(0);
  const targetPage = useRef<number | null>(null);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const usableHeight = height - insets.top - insets.bottom;
  const compact = usableHeight < 650;
  const artworkHeight = Math.min(310, Math.max(158, Math.round(usableHeight * (compact ? 0.31 : 0.36))));
  const titleSize = Math.min(40, Math.max(24, Math.floor(pageWidth * 0.098)));
  const isLastSlide = page === lastSlide;

  useEffect(() => {
    let mounted = true;
    const update = (enabled: boolean) => {
      if (mounted) setReduceMotion(enabled);
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(update);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const selectPage = useCallback((index: number) => {
    if (!pageWidth || !pager.current || index < 0 || index > lastSlide) return;
    if (index === currentPage.current && targetPage.current === null) return;

    targetPage.current = index;
    const x = index * pageWidth;

    if (reduceMotion) {
      currentPage.current = index;
      targetPage.current = null;
      scrollPosition.setValue(x);
      setPage(index);
    }

    pager.current.scrollTo({ x, animated: !reduceMotion });
  }, [pageWidth, reduceMotion, scrollPosition]);

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const index = targetPage.current ?? currentPage.current;
      if (index === 0) return false;

      selectPage(index - 1);
      return true;
    });
    return () => subscription.remove();
  }, [selectPage]));

  useEffect(() => {
    if (pageWidth === 0) return;

    const listener = scrollPosition.addListener(({ value: x }) => {
      const index = Math.max(0, Math.min(lastSlide, Math.round(x / pageWidth)));
      if (currentPage.current !== index) {
        currentPage.current = index;
        setPage(index);
      }

      const target = targetPage.current;
      if (target !== null && Math.abs(x - target * pageWidth) < 2) {
        targetPage.current = null;
      }
    });
    return () => scrollPosition.removeListener(listener);
  }, [pageWidth, scrollPosition]);

  const onScroll = useMemo(() => Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollPosition } } }],
    { useNativeDriver: nativeDriver },
  ), [scrollPosition]);

  function alignPager() {
    const x = currentPage.current * pageWidth;
    targetPage.current = null;
    pager.current?.scrollTo({ x, animated: false });
    scrollPosition.setValue(x);
  }

  function advance() {
    if (currentPage.current === lastSlide) {
      onFinish();
    } else if (targetPage.current === null) {
      selectPage(currentPage.current + 1);
    }
  }

  function animateAtPage(index: number, outputRange: number[]) {
    const center = index * pageWidth;
    return scrollPosition.interpolate({
      inputRange: [center - pageWidth, center, center + pageWidth],
      outputRange,
      extrapolate: 'clamp',
    });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView style={styles.overflow} contentContainerStyle={[styles.content, compact && styles.compactContent]}>
        <View style={[styles.shell, compact && styles.compactShell]}>
          <View style={styles.header}>
            <Wordmark />
            {!isLastSlide && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Skip onboarding"
                onPress={onFinish}
                style={({ pressed }) => [styles.skip, pressed && styles.pressed]}>
                <Text style={styles.skipLabel}>Skip</Text>
              </Pressable>
            )}
          </View>

          <View onLayout={({ nativeEvent }) => setPageWidth(nativeEvent.layout.width)}>
            {pageWidth > 0 && (
              <Animated.ScrollView
                horizontal
                pagingEnabled
                bounces={false}
                overScrollMode="never"
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={onScroll}
                onScrollBeginDrag={() => { targetPage.current = null; }}
                onContentSizeChange={alignPager}
                ref={pager}
                style={styles.pager}>
                {slides.map((slide, index) => (
                  <View
                    key={slide.artwork}
                    aria-hidden={page !== index}
                    style={[styles.slide, compact && styles.compactSlide, { width: pageWidth }]}>
                    <Animated.View style={reduceMotion ? undefined : {
                      opacity: animateAtPage(index, [0.88, 1, 0.88]),
                      transform: [{ scale: animateAtPage(index, [0.97, 1, 0.97]) }],
                    }}>
                      <OnboardingArtwork kind={slide.artwork} width={pageWidth} height={artworkHeight} />
                    </Animated.View>
                    <View style={styles.copy}>
                      <Text
                        accessibilityRole="header"
                        accessibilityLabel={`${slide.title} ${slide.accent}`}
                        style={[styles.title, { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.13) }]}>
                        {slide.title}{'\n'}
                        <Text style={styles.accent}>{slide.accent}</Text>
                      </Text>
                      <Text style={[styles.description, compact && styles.compactDescription]}>{slide.description}</Text>
                    </View>
                  </View>
                ))}
              </Animated.ScrollView>
            )}
          </View>

          <View style={styles.footer}>
            <View style={styles.pagination}>
              {slides.map((slide, index) => {
                const selected = page === index;
                return (
                  <Pressable
                    key={slide.artwork}
                    accessibilityRole="button"
                    accessibilityLabel={`Page ${index + 1} of ${slides.length}. ${slide.label}${selected ? ', current page' : ''}`}
                    accessibilityState={{ selected }}
                    onPress={() => selectPage(index)}
                    style={styles.pageButton}>
                    <Animated.View style={[styles.dot,
                      pageWidth > 0 && !reduceMotion ? {
                        opacity: animateAtPage(index, [0.28, 1, 0.28]),
                        transform: [{ scaleX: animateAtPage(index, [0.28, 1, 0.28]) }],
                      } : {
                        opacity: selected ? 1 : 0.28,
                        transform: [{ scaleX: selected ? 1 : 0.28 }],
                      },
                    ]} />
                  </Pressable>
                );
              })}
            </View>
            <Button
              title={isLastSlide ? 'Get Started' : 'Next'}
              variant="brand"
              size="lg"
              onPress={advance}
              disabled={!pageWidth}
              style={styles.primaryButton}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AuthPalette.background,
  },
  overflow: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 20,
  },
  compactContent: {
    paddingTop: 9,
    paddingBottom: 12,
  },
  shell: {
    width: '100%',
    maxWidth: 448,
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 19,
  },
  compactShell: {
    gap: 13,
  },
  header: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  skip: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  skipLabel: {
    color: AuthPalette.primary,
    fontFamily: authBodyFont,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.62,
  },
  pager: {
    flexGrow: 0,
  },
  slide: {
    gap: 23,
  },
  compactSlide: {
    gap: 16,
  },
  copy: {
    gap: 12,
  },
  title: {
    color: AuthPalette.text,
    fontFamily: authDisplayFont,
    fontWeight: '700',
    letterSpacing: -1.15,
    includeFontPadding: false,
  },
  accent: {
    color: AuthPalette.primary,
  },
  description: {
    color: AuthPalette.muted,
    fontFamily: authBodyFont,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 420,
    includeFontPadding: false,
  },
  compactDescription: {
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    gap: 4,
  },
  pagination: {
    flexDirection: 'row',
    alignSelf: 'center',
  },
  pageButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: AuthPalette.primary,
  },
  primaryButton: {
    minHeight: 52,
  },
});
