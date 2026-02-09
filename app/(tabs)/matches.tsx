import { useCallback } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { Match } from '@/lib/storage';
import Avatar from '@/components/Avatar';
import { BENGALURU_COFFEE_SHOPS } from '@/lib/coffee-shops';

function MatchItem({ match, index }: { match: Match; index: number }) {
  const shop = match.shopId ? BENGALURU_COFFEE_SHOPS.find(s => s.id === match.shopId) : null;
  const lastMsg = match.chatMessages?.length > 0 ? match.chatMessages[match.chatMessages.length - 1] : null;
  const timeAgo = getTimeAgo(match.timestamp);

  return (
    <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(index * 60).springify() : undefined}>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: '/chat/[id]', params: { id: match.id } });
        }}
        style={({ pressed }) => [
          styles.matchCard,
          pressed && styles.matchCardPressed,
        ]}
      >
        <Avatar letter={match.matchedPerson.avatar} name={match.matchedPerson.name} size={50} />
        <View style={styles.matchInfo}>
          <View style={styles.matchTop}>
            <Text style={styles.matchName}>{match.matchedPerson.name}</Text>
            <Text style={styles.matchTime}>{timeAgo}</Text>
          </View>
          {match.commonInterests.length > 0 && (
            <View style={styles.commonRow}>
              {match.commonInterests.slice(0, 3).map(interest => (
                <View key={interest} style={styles.commonChip}>
                  <Text style={styles.commonText}>{interest}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.matchBottom}>
            <View style={styles.orderRow}>
              <Ionicons name="cafe" size={11} color={Colors.primary} />
              <Text style={styles.orderText}>{match.matchedPerson.favoriteOrder}</Text>
            </View>
            {shop && (
              <Text style={styles.shopText} numberOfLines={1}>at {shop.name}</Text>
            )}
          </View>
          {lastMsg && (
            <Text style={styles.lastMsg} numberOfLines={1}>
              {lastMsg.sender === 'me' ? 'You: ' : ''}{lastMsg.text}
            </Text>
          )}
        </View>
        <View style={styles.matchActions}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push({ pathname: '/user-profile/[id]', params: { id: match.id } });
            }}
          >
            <Ionicons name="person-circle-outline" size={24} color={Colors.textMuted} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const { matches, refreshData } = useApp();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  useFocusEffect(
    useCallback(() => {
      refreshData();
    }, [refreshData])
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Coffee Matches</Text>
        {matches.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{matches.length}</Text>
          </View>
        )}
      </View>

      {matches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Feather name="users" size={36} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptyText}>
            Order a coffee at a nearby shop to get matched with someone in line
          </Text>
          <Pressable
            onPress={() => router.push('/(tabs)/explore')}
            style={styles.exploreBtn}
          >
            <Ionicons name="compass" size={18} color="#FFFFFF" />
            <Text style={styles.exploreBtnText}>Explore Shops</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => <MatchItem match={item} index={index} />}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 20 }]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 24,
    color: Colors.text,
  },
  countBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  countText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
  },
  matchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 12,
  },
  matchCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  matchInfo: {
    flex: 1,
  },
  matchTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  matchName: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: Colors.text,
  },
  matchTime: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  commonRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 4,
  },
  commonChip: {
    backgroundColor: Colors.warmLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  commonText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 10,
    color: Colors.primary,
    textTransform: 'capitalize',
  },
  matchBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  orderText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.primary,
  },
  shopText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    flex: 1,
  },
  lastMsg: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  matchActions: {
    paddingLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 20,
    color: Colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  exploreBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
    color: '#FFFFFF',
  },
});
