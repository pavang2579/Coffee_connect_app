import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { INTERESTS } from '@/lib/interests';
import Avatar from '@/components/Avatar';
import { apiRequest } from '@/lib/query-client';
import { ProfileEnrichment } from '@/lib/storage';

export default function UserProfileScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches, profile: myProfile } = useApp();
  const [enrichment, setEnrichment] = useState<ProfileEnrichment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const match = matches.find(m => m.id === id);

  useEffect(() => {
    if (!match) return;

    const person = match.matchedPerson;
    if (person.enrichment) {
      setEnrichment(person.enrichment);
      setIsLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await apiRequest('POST', '/api/enrich-profile', {
          name: person.name,
          bio: person.bio,
          interests: person.interests,
          favoriteOrder: person.favoriteOrder,
        });
        const data = await res.json();
        setEnrichment(data);
      } catch (err) {
        console.error('Failed to enrich:', err);
      }
      setIsLoading(false);
    })();
  }, [match]);

  if (!match) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </Pressable>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Profile not found</Text>
        </View>
      </View>
    );
  }

  const person = match.matchedPerson;
  const interestLabels = person.interests.map(id => {
    const found = INTERESTS.find(i => i.id === id);
    return found ? found.label : id;
  });

  const myInterests = myProfile?.interests || [];
  const commonInterests = person.interests.filter(i => myInterests.includes(i));
  const uniqueInterests = person.interests.filter(i => !myInterests.includes(i));

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{person.name}'s Profile</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(100).springify() : undefined} style={styles.profileCard}>
          <Avatar letter={person.avatar} name={person.name} size={80} />
          <Text style={styles.name}>{person.name}</Text>
          <Text style={styles.bio}>{person.bio}</Text>
          <View style={styles.orderBadge}>
            <Ionicons name="cafe" size={14} color={Colors.primary} />
            <Text style={styles.orderText}>{person.favoriteOrder}</Text>
          </View>
        </Animated.View>

        {commonInterests.length > 0 && (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(200).springify() : undefined}>
            <View style={styles.sectionHeader}>
              <Ionicons name="heart" size={16} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Shared Interests</Text>
            </View>
            <View style={styles.chipRow}>
              {commonInterests.map((id, i) => {
                const found = INTERESTS.find(int => int.id === id);
                return (
                  <View key={i} style={styles.sharedChip}>
                    <Text style={styles.sharedChipText}>{found?.label || id}</Text>
                  </View>
                );
              })}
            </View>
          </Animated.View>
        )}

        {uniqueInterests.length > 0 && (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(250).springify() : undefined}>
            <Text style={styles.sectionLabel}>Other Interests</Text>
            <View style={styles.chipRow}>
              {uniqueInterests.map((id, i) => {
                const found = INTERESTS.find(int => int.id === id);
                return (
                  <View key={i} style={styles.otherChip}>
                    <Text style={styles.otherChipText}>{found?.label || id}</Text>
                  </View>
                );
              })}
            </View>
          </Animated.View>
        )}

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>AI is generating insights...</Text>
          </View>
        ) : enrichment ? (
          <Animated.View entering={Platform.OS !== 'web' ? FadeIn.delay(300) : undefined}>
            <View style={styles.sectionHeader}>
              <Ionicons name="sparkles" size={16} color={Colors.primary} />
              <Text style={styles.sectionTitle}>AI Insights</Text>
            </View>

            <View style={styles.insightCard}>
              <Text style={styles.insightLabel}>Coffee Vibe</Text>
              <Text style={styles.insightText}>{enrichment.coffeeMeetupStyle}</Text>
            </View>

            <View style={styles.insightCard}>
              <Text style={styles.insightLabel}>About {person.name}</Text>
              <Text style={styles.insightText}>{enrichment.personalitySummary}</Text>
            </View>

            <View style={styles.insightCard}>
              <Text style={styles.insightLabel}>Conversation Starters</Text>
              {enrichment.conversationStarters.map((s, i) => (
                <View key={i} style={styles.starterRow}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.starterText}>{s}</Text>
                </View>
              ))}
            </View>

            <View style={styles.tagSection}>
              {enrichment.matchingTags.map((tag, i) => (
                <View key={i} style={styles.tagChip}>
                  <Text style={styles.tagText}>#{tag}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        ) : null}
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 12 }]}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push({ pathname: '/chat/[id]', params: { id: match.id } });
          }}
          style={({ pressed }) => [
            styles.chatBtn,
            pressed && styles.chatBtnPressed,
          ]}
        >
          <Ionicons name="chatbubbles" size={20} color="#FFFFFF" />
          <Text style={styles.chatBtnText}>Chat with {person.name}</Text>
        </Pressable>
      </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: Colors.text,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  profileCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  name: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 24,
    color: Colors.text,
    marginTop: 12,
    marginBottom: 4,
  },
  bio: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  orderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.warmLight,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  orderText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 17,
    color: Colors.text,
  },
  sectionLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  sharedChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Colors.primary,
  },
  sharedChipText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: '#FFFFFF',
  },
  otherChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Colors.warm,
  },
  otherChipText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.primaryDark,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.primary,
  },
  insightCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  insightLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  insightText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.text,
    lineHeight: 22,
  },
  starterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 7,
  },
  starterText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    lineHeight: 20,
  },
  tagSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    marginBottom: 20,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Colors.warmLight,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  tagText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.primaryDark,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  chatBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  chatBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 16,
    color: Colors.textSecondary,
  },
});
