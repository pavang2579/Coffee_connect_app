import { useEffect, useState, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  withRepeat,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import Avatar from '@/components/Avatar';
import { CREDITS_PER_ORDER } from '@/lib/storage';

export default function MatchingScreen() {
  const insets = useSafeAreaInsets();
  const { orderId, drinkName, shopId } = useLocalSearchParams<{ orderId: string; drinkName: string; shopId?: string }>();
  const { findMatch, earnAICredits } = useApp();
  const [phase, setPhase] = useState<'searching' | 'found' | 'revealed'>('searching');
  const [matchData, setMatchData] = useState<{ name: string; bio: string; favoriteOrder: string; avatar: string } | null>(null);
  const [matchId, setMatchId] = useState<string>('');
  const [creditsEarned, setCreditsEarned] = useState(false);

  const pulseScale = useSharedValue(1);
  const searchRotation = useSharedValue(0);
  const matchOpacity = useSharedValue(0);
  const matchScale = useSharedValue(0.5);
  const cardSlide = useSharedValue(50);
  const cardOpacity = useSharedValue(0);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    searchRotation.value = withRepeat(
      withTiming(360, { duration: 3000, easing: Easing.linear }),
      -1
    );

    const timer = setTimeout(async () => {
      if (!orderId) return;
      const match = await findMatch(orderId, shopId);
      setMatchData(match.matchedPerson);
      setMatchId(match.id);
      setPhase('found');

      await earnAICredits(CREDITS_PER_ORDER, `Coffee order: ${drinkName || 'Coffee'}`);
      setCreditsEarned(true);

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      matchOpacity.value = withTiming(1, { duration: 400 });
      matchScale.value = withSpring(1, { damping: 12 });

      setTimeout(() => {
        setPhase('revealed');
        cardOpacity.value = withTiming(1, { duration: 500 });
        cardSlide.value = withSpring(0, { damping: 15 });

        setTimeout(() => {
          router.replace({ pathname: '/chat/[id]', params: { id: match.id } });
        }, 2500);
      }, 1500);
    }, 2500 + Math.random() * 1500);

    return () => clearTimeout(timer);
  }, [orderId]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${searchRotation.value}deg` }],
  }));

  const matchStyle = useAnimatedStyle(() => ({
    opacity: matchOpacity.value,
    transform: [{ scale: matchScale.value }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardSlide.value }],
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      {phase === 'searching' && (
        <View style={styles.backRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </Pressable>
        </View>
      )}
      <View style={styles.center}>
        {phase === 'searching' && (
          <>
            <Animated.View style={[styles.pulseOuter, pulseStyle]}>
              <View style={styles.pulseMiddle}>
                <View style={styles.pulseInner}>
                  <Animated.View style={rotationStyle}>
                    <Ionicons name="search" size={36} color={Colors.primary} />
                  </Animated.View>
                </View>
              </View>
            </Animated.View>
            <Text style={styles.searchTitle}>Finding your match...</Text>
            <Text style={styles.searchSub}>Looking for someone ordering {drinkName || 'coffee'}</Text>
          </>
        )}

        {(phase === 'found' || phase === 'revealed') && matchData && (
          <Animated.View style={[styles.matchContainer, matchStyle]}>
            <View style={styles.matchIconRow}>
              <View style={styles.myAvatar}>
                <Ionicons name="person" size={28} color={Colors.primary} />
              </View>
              <View style={styles.heartContainer}>
                <Ionicons name="cafe" size={22} color={Colors.primary} />
              </View>
              <Avatar letter={matchData.avatar} name={matchData.name} size={64} />
            </View>
            <Text style={styles.matchTitle}>Match Found!</Text>
            <Text style={styles.matchName}>{matchData.name}</Text>
            {creditsEarned && (
              <View style={styles.creditBadge}>
                <Ionicons name="sparkles" size={14} color="#F5A623" />
                <Text style={styles.creditBadgeText}>+{CREDITS_PER_ORDER} AI Credits Earned</Text>
              </View>
            )}
          </Animated.View>
        )}

        {phase === 'revealed' && matchData && (
          <Animated.View style={[styles.revealCard, cardStyle]}>
            <Text style={styles.revealBio}>{matchData.bio}</Text>
            <View style={styles.revealOrderRow}>
              <Ionicons name="cafe" size={14} color={Colors.primary} />
              <Text style={styles.revealOrder}>Also ordering: {matchData.favoriteOrder}</Text>
            </View>
            <Text style={styles.redirectText}>Opening chat...</Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  pulseOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  pulseMiddle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  searchTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 8,
  },
  searchSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  matchContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  matchIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  myAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.cardBorder,
  },
  matchTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 26,
    color: Colors.primary,
    marginBottom: 4,
  },
  matchName: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 18,
    color: Colors.text,
  },
  revealCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: 'center',
  },
  revealBio: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 14,
  },
  revealOrderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  revealOrder: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.primary,
  },
  redirectText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
  },
  creditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF8E7',
    borderWidth: 1,
    borderColor: '#F5D68E',
  },
  creditBadgeText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    color: '#C48A1A',
  },
});
