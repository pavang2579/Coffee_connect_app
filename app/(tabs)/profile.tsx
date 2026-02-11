import { useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { INTERESTS } from '@/lib/interests';
import Avatar from '@/components/Avatar';
import { apiRequest } from '@/lib/query-client';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, saveProfile, matches, aiCredits, logout } = useApp();
  const [isEnriching, setIsEnriching] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  if (!profile) return null;

  const interestLabels = profile.interests.map(id => {
    const found = INTERESTS.find(i => i.id === id);
    return found ? found.label : id;
  });

  const handleEnrich = async () => {
    if (isEnriching) return;
    setIsEnriching(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const res = await apiRequest('POST', '/api/enrich-profile', {
        name: profile.name,
        bio: profile.bio,
        interests: interestLabels,
        favoriteOrder: profile.favoriteOrder,
      });
      const enrichment = await res.json();
      await saveProfile({ ...profile, enrichment });
    } catch (err) {
      console.error('Enrichment failed:', err);
    }
    setIsEnriching(false);
  };

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await logout();
    router.replace('/auth');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <Pressable onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(100).springify() : undefined} style={styles.profileCard}>
          <View style={styles.avatarSection}>
            {profile.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.profilePhoto} />
            ) : (
              <Avatar letter={profile.avatar} name={profile.name} size={88} />
            )}
            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.profileBio}>{profile.bio}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{matches.length}</Text>
              <Text style={styles.statLabel}>Matches</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="cafe" size={18} color={Colors.primary} />
              <Text style={styles.statLabel}>{profile.favoriteOrder}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.interests.length}</Text>
              <Text style={styles.statLabel}>Interests</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(150).springify() : undefined}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/ai-studio');
            }}
            style={({ pressed }) => [
              styles.aiStudioCard,
              pressed && styles.aiStudioCardPressed,
            ]}
          >
            <View style={styles.aiStudioLeft}>
              <View style={styles.aiStudioIcon}>
                <Ionicons name="sparkles" size={22} color="#F5A623" />
              </View>
              <View>
                <Text style={styles.aiStudioTitle}>AI Studio</Text>
                <Text style={styles.aiStudioSub}>Create images & videos with AI</Text>
              </View>
            </View>
            <View style={styles.aiCreditBadge}>
              <Text style={styles.aiCreditBadgeNum}>{aiCredits.balance}</Text>
              <Ionicons name="sparkles" size={12} color="#C48A1A" />
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(200).springify() : undefined}>
          <Text style={styles.sectionTitle}>Interests</Text>
          <View style={styles.interestChips}>
            {interestLabels.map((label, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>{label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {!profile.enrichment ? (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(300).springify() : undefined}>
            <Pressable
              onPress={handleEnrich}
              disabled={isEnriching}
              style={({ pressed }) => [
                styles.enrichCard,
                pressed && !isEnriching && styles.enrichCardPressed,
              ]}
            >
              {isEnriching ? (
                <View style={styles.enrichLoading}>
                  <ActivityIndicator size="small" color={Colors.primary} />
                  <Text style={styles.enrichLoadingText}>AI is analyzing your profile...</Text>
                </View>
              ) : (
                <>
                  <View style={styles.enrichIconRow}>
                    <View style={styles.enrichIcon}>
                      <Ionicons name="sparkles" size={24} color={Colors.primary} />
                    </View>
                    <View style={styles.enrichTextCol}>
                      <Text style={styles.enrichTitle}>AI Profile Insights</Text>
                      <Text style={styles.enrichSub}>Get conversation starters and matching tags</Text>
                    </View>
                  </View>
                  <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
                </>
              )}
            </Pressable>
          </Animated.View>
        ) : (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(300).springify() : undefined}>
            <Text style={styles.sectionTitle}>AI Insights</Text>

            <View style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <Ionicons name="sparkles" size={16} color={Colors.primary} />
                <Text style={styles.insightLabel}>Your Coffee Vibe</Text>
              </View>
              <Text style={styles.insightText}>{profile.enrichment.coffeeMeetupStyle}</Text>
            </View>

            <View style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <Ionicons name="person" size={16} color={Colors.primary} />
                <Text style={styles.insightLabel}>Personality</Text>
              </View>
              <Text style={styles.insightText}>{profile.enrichment.personalitySummary}</Text>
            </View>

            <View style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <Ionicons name="chatbubbles" size={16} color={Colors.primary} />
                <Text style={styles.insightLabel}>Conversation Starters</Text>
              </View>
              {profile.enrichment.conversationStarters.map((s, i) => (
                <View key={i} style={styles.starterRow}>
                  <Text style={styles.starterBullet}>{i + 1}</Text>
                  <Text style={styles.starterText}>{s}</Text>
                </View>
              ))}
            </View>

            <View style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <Ionicons name="pricetags" size={16} color={Colors.primary} />
                <Text style={styles.insightLabel}>Matching Tags</Text>
              </View>
              <View style={styles.tagChips}>
                {profile.enrichment.matchingTags.map((tag, i) => (
                  <View key={i} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>

            <Pressable
              onPress={handleEnrich}
              disabled={isEnriching}
              style={styles.refreshBtn}
            >
              {isEnriching ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <>
                  <Ionicons name="refresh" size={16} color={Colors.primary} />
                  <Text style={styles.refreshText}>Refresh Insights</Text>
                </>
              )}
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>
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
  headerTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 24,
    color: Colors.text,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  profileCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profilePhoto: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 12,
  },
  profileName: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 24,
    color: Colors.text,
    marginBottom: 4,
  },
  profileBio: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 20,
    color: Colors.text,
  },
  statLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.cardBorder,
  },
  sectionTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 12,
  },
  interestChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.warm,
  },
  chipText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.primaryDark,
  },
  enrichCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.warmLight,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: Colors.accent,
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  enrichCardPressed: {
    opacity: 0.8,
  },
  enrichIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  enrichIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enrichTextCol: {
    flex: 1,
  },
  enrichTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 2,
  },
  enrichSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  enrichLoading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  enrichLoadingText: {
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
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  insightLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    color: Colors.text,
  },
  insightText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  starterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  starterBullet: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    color: Colors.primary,
    width: 18,
    textAlign: 'center',
  },
  starterText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  tagChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Colors.warm,
  },
  tagText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.primaryDark,
    textTransform: 'capitalize',
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    marginTop: 4,
    marginBottom: 20,
  },
  refreshText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.primary,
  },
  aiStudioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2C1810',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  aiStudioCardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  aiStudioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiStudioIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 166, 35, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiStudioTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 1,
  },
  aiStudioSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  aiCreditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  aiCreditBadgeNum: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 16,
    color: '#C48A1A',
  },
});
