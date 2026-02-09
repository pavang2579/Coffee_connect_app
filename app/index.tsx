import { useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import MatchCard from '@/components/MatchCard';
import Avatar from '@/components/Avatar';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, matches, orders, isLoading, refreshData } = useApp();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  useFocusEffect(
    useCallback(() => {
      refreshData();
    }, [refreshData])
  );

  useEffect(() => {
    if (!isLoading && !profile) {
      router.replace('/onboarding');
    }
  }, [isLoading, profile]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: Colors.background }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!profile) return null;

  const recentMatches = matches.slice(0, 10);
  const activeOrders = orders.filter(o => o.status === 'pending');

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Hey, {profile.name}</Text>
          <Text style={styles.subGreeting}>Ready for a coffee meet?</Text>
        </View>
        <Avatar letter={profile.avatar} name={profile.name} size={44} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + webBottomInset + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(100).springify() : undefined}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/order');
            }}
            style={({ pressed }) => [
              styles.orderCard,
              pressed && styles.orderCardPressed,
            ]}
          >
            <View style={styles.orderCardContent}>
              <View style={styles.orderIconBg}>
                <Ionicons name="cafe" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.orderCardText}>
                <Text style={styles.orderCardTitle}>Order Coffee</Text>
                <Text style={styles.orderCardSub}>Pre-order & get matched with someone</Text>
              </View>
            </View>
            <View style={styles.orderArrow}>
              <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
            </View>
          </Pressable>
        </Animated.View>

        {activeOrders.length > 0 && (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(200).springify() : undefined}>
            <View style={styles.activeOrderBanner}>
              <View style={styles.activeOrderDot} />
              <Text style={styles.activeOrderText}>
                {activeOrders.length} order{activeOrders.length > 1 ? 's' : ''} waiting for a match
              </Text>
            </View>
          </Animated.View>
        )}

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(300).springify() : undefined}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Coffee Matches</Text>
            {recentMatches.length > 0 && (
              <Text style={styles.sectionCount}>{matches.length}</Text>
            )}
          </View>

          {recentMatches.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Feather name="users" size={32} color={Colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No matches yet</Text>
              <Text style={styles.emptyText}>
                Pre-order a coffee to get matched with someone in line
              </Text>
            </View>
          ) : (
            recentMatches.map((match, index) => (
              <Animated.View
                key={match.id}
                entering={Platform.OS !== 'web' ? FadeInDown.delay(400 + index * 80).springify() : undefined}
              >
                <MatchCard
                  match={match}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({ pathname: '/chat/[id]', params: { id: match.id } });
                  }}
                />
              </Animated.View>
            ))
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 26,
    color: Colors.text,
  },
  subGreeting: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  orderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  orderCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  orderCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  orderIconBg: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderCardText: {
    flex: 1,
  },
  orderCardTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  orderCardSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  orderArrow: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeOrderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 10,
  },
  activeOrderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  activeOrderText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: '#2E7D32',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 20,
    color: Colors.text,
  },
  sectionCount: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
    backgroundColor: Colors.warm,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 17,
    color: Colors.text,
    marginBottom: 6,
  },
  emptyText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
