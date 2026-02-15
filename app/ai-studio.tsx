import { useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, TextInput, StyleSheet, Platform, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { AIGenType, AI_GEN_COSTS, AI_GEN_LABELS } from '@/lib/storage';
import { apiRequest } from '@/lib/query-client';

interface GenOption {
  type: AIGenType;
  icon: string;
  iconSet: 'ionicons' | 'material';
  desc: string;
  gradient: string[];
}

const GEN_OPTIONS: GenOption[] = [
  { type: 'profile_pic', icon: 'person-circle', iconSet: 'ionicons', desc: 'AI avatar for your profile', gradient: ['#C45E3A', '#E8845C'] },
  { type: 'coffee_art', icon: 'cafe', iconSet: 'ionicons', desc: 'Latte art & coffee designs', gradient: ['#8B5E3C', '#D4A76A'] },
  { type: 'memory', icon: 'camera', iconSet: 'ionicons', desc: 'Coffee meetup memories', gradient: ['#E6A96F', '#F5D0A9'] },
  { type: 'meetup_highlight', icon: 'movie-open', iconSet: 'material', desc: 'Meetup highlight clips', gradient: ['#7B1FA2', '#CE93D8'] },
  { type: 'reel', icon: 'play-circle', iconSet: 'ionicons', desc: 'Short social reels', gradient: ['#1976D2', '#64B5F6'] },
];

function GenOptionCard({ option, onPress, disabled }: { option: GenOption; onPress: () => void; disabled: boolean }) {
  const cost = AI_GEN_COSTS[option.type];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.genCard,
        pressed && styles.genCardPressed,
        disabled && styles.genCardDisabled,
      ]}
    >
      <View style={[styles.genIconWrap, { backgroundColor: option.gradient[0] + '18' }]}>
        {option.iconSet === 'ionicons' ? (
          <Ionicons name={option.icon as keyof typeof Ionicons.glyphMap} size={26} color={option.gradient[0]} />
        ) : (
          <MaterialCommunityIcons name={option.icon as keyof typeof MaterialCommunityIcons.glyphMap} size={26} color={option.gradient[0]} />
        )}
      </View>
      <View style={styles.genTextCol}>
        <Text style={styles.genTitle}>{AI_GEN_LABELS[option.type]}</Text>
        <Text style={styles.genDesc}>{option.desc}</Text>
      </View>
      <View style={styles.genCostBadge}>
        <Ionicons name="sparkles" size={12} color="#C48A1A" />
        <Text style={styles.genCostText}>{cost}</Text>
      </View>
    </Pressable>
  );
}

function GalleryItem({ item }: { item: { id: string; type: AIGenType; imageUrl: string; prompt: string; createdAt: number } }) {
  return (
    <View style={styles.galleryItem}>
      <Image source={{ uri: item.imageUrl }} style={styles.galleryImage} />
      <View style={styles.galleryOverlay}>
        <Text style={styles.galleryType}>{AI_GEN_LABELS[item.type]}</Text>
      </View>
    </View>
  );
}

export default function AIStudioScreen() {
  const insets = useSafeAreaInsets();
  const { aiCredits, aiGallery, spendAICredits, addToGallery, profile } = useApp();
  const [selectedType, setSelectedType] = useState<AIGenType | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<{ description: string; imageUrl: string } | null>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const handleSelectType = (type: AIGenType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const cost = AI_GEN_COSTS[type];
    if (aiCredits.balance < cost) {
      Alert.alert('Not Enough Credits', `You need ${cost} credits for this. Order more coffee to earn credits!`);
      return;
    }
    setSelectedType(type);
    setPrompt('');
    setGeneratedResult(null);
  };

  const handleGenerate = async () => {
    if (!selectedType || !prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const cost = AI_GEN_COSTS[selectedType];

    try {
      const res = await apiRequest('POST', '/api/ai-generate', {
        type: selectedType,
        prompt: prompt.trim(),
        userName: profile?.name || 'User',
      });
      const data = await res.json();

      await spendAICredits(cost, `${AI_GEN_LABELS[selectedType]}: ${prompt.trim()}`);

      setGeneratedResult({ description: data.description, imageUrl: data.imageUrl });

      const genItem = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: selectedType,
        prompt: prompt.trim(),
        imageUrl: data.imageUrl,
        createdAt: Date.now(),
        creditCost: cost,
      };
      await addToGallery(genItem);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      console.error('AI generation failed:', err);
      Alert.alert('Generation Failed', 'Something went wrong. Your credits have not been charged.');
    }

    setIsGenerating(false);
  };

  const handleBack = () => {
    if (selectedType && !isGenerating) {
      setSelectedType(null);
      setPrompt('');
      setGeneratedResult(null);
    } else {
      router.back();
    }
  };

  const PROMPT_HINTS: Record<AIGenType, string> = {
    profile_pic: 'e.g., "A warm coffee lover with curly hair"',
    coffee_art: 'e.g., "Leaf pattern latte art on a rainy day"',
    memory: 'e.g., "Friends laughing at Third Wave Coffee"',
    meetup_highlight: 'e.g., "Lively evening meetup at a rooftop cafe"',
    reel: 'e.g., "Quick cuts of the best coffee moments"',
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>AI Studio</Text>
        <View style={styles.creditHeader}>
          <Ionicons name="sparkles" size={16} color="#F5A623" />
          <Text style={styles.creditHeaderText}>{aiCredits.balance}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + webBottomInset + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {!selectedType ? (
          <>
            <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(50).springify() : undefined} style={styles.creditCard}>
              <View style={styles.creditCardLeft}>
                <View style={styles.creditIconCircle}>
                  <Ionicons name="sparkles" size={28} color="#F5A623" />
                </View>
                <View>
                  <Text style={styles.creditBalance}>{aiCredits.balance}</Text>
                  <Text style={styles.creditLabel}>AI Credits</Text>
                </View>
              </View>
              <View style={styles.creditStats}>
                <View style={styles.creditStatItem}>
                  <Text style={styles.creditStatVal}>{aiCredits.totalEarned}</Text>
                  <Text style={styles.creditStatLbl}>Earned</Text>
                </View>
                <View style={styles.creditStatDivider} />
                <View style={styles.creditStatItem}>
                  <Text style={styles.creditStatVal}>{aiCredits.totalSpent}</Text>
                  <Text style={styles.creditStatLbl}>Spent</Text>
                </View>
              </View>
            </Animated.View>

            <Text style={styles.sectionTitle}>Create with AI</Text>
            <Text style={styles.sectionSub}>Each coffee order earns you 3 credits</Text>

            <View style={styles.genGrid}>
              <Text style={styles.genSectionLabel}>Images</Text>
              {GEN_OPTIONS.filter(o => ['profile_pic', 'coffee_art', 'memory'].includes(o.type)).map((option, i) => (
                <Animated.View key={option.type} entering={Platform.OS !== 'web' ? FadeInDown.delay(100 + i * 60).springify() : undefined}>
                  <GenOptionCard
                    option={option}
                    onPress={() => handleSelectType(option.type)}
                    disabled={aiCredits.balance < AI_GEN_COSTS[option.type]}
                  />
                </Animated.View>
              ))}

              <Text style={[styles.genSectionLabel, { marginTop: 16 }]}>Videos</Text>
              {GEN_OPTIONS.filter(o => ['meetup_highlight', 'reel'].includes(o.type)).map((option, i) => (
                <Animated.View key={option.type} entering={Platform.OS !== 'web' ? FadeInDown.delay(280 + i * 60).springify() : undefined}>
                  <GenOptionCard
                    option={option}
                    onPress={() => handleSelectType(option.type)}
                    disabled={aiCredits.balance < AI_GEN_COSTS[option.type]}
                  />
                </Animated.View>
              ))}
            </View>

            {aiGallery.length > 0 && (
              <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(400).springify() : undefined}>
                <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Your Gallery</Text>
                <View style={styles.galleryGrid}>
                  {aiGallery.map(item => (
                    <GalleryItem key={item.id} item={item} />
                  ))}
                </View>
              </Animated.View>
            )}
          </>
        ) : (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <View style={styles.promptHeader}>
              <View style={styles.promptTypeRow}>
                <Text style={styles.promptTypeLabel}>{AI_GEN_LABELS[selectedType]}</Text>
                <View style={styles.promptCost}>
                  <Ionicons name="sparkles" size={12} color="#C48A1A" />
                  <Text style={styles.promptCostText}>{AI_GEN_COSTS[selectedType]} credits</Text>
                </View>
              </View>
            </View>

            <Text style={styles.promptLabel}>Describe what you want</Text>
            <TextInput
              style={styles.promptInput}
              placeholder={PROMPT_HINTS[selectedType]}
              placeholderTextColor={Colors.textMuted}
              value={prompt}
              onChangeText={setPrompt}
              multiline
              maxLength={200}
              editable={!isGenerating && !generatedResult}
            />
            <Text style={styles.charCount}>{prompt.length}/200</Text>

            {!generatedResult && (
              <Pressable
                onPress={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                style={({ pressed }) => [
                  styles.generateBtn,
                  pressed && styles.generateBtnPressed,
                  (!prompt.trim() || isGenerating) && styles.generateBtnDisabled,
                ]}
              >
                {isGenerating ? (
                  <View style={styles.genLoadingRow}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.generateBtnText}>Creating your {selectedType === 'meetup_highlight' || selectedType === 'reel' ? 'video' : 'image'}...</Text>
                  </View>
                ) : (
                  <>
                    <Ionicons name="sparkles" size={18} color="#FFFFFF" />
                    <Text style={styles.generateBtnText}>Generate</Text>
                  </>
                )}
              </Pressable>
            )}

            {generatedResult && (
              <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined} style={styles.resultCard}>
                <View style={styles.resultImageContainer}>
                  <Image 
                    source={{ uri: generatedResult.imageUrl }} 
                    style={styles.resultImage}
                    onLoadStart={() => console.log('Image loading started:', generatedResult.imageUrl)}
                    onLoad={() => console.log('Image loaded successfully')}
                    onError={(e) => console.error('Image load error:', e.nativeEvent.error)}
                  />
                  {isGenerating && (
                    <View style={styles.imageOverlayLoading}>
                      <ActivityIndicator size="large" color={Colors.primary} />
                    </View>
                  )}
                </View>
                <Text style={styles.resultDesc}>{generatedResult.description}</Text>
                <Pressable
                  onPress={() => {
                    setSelectedType(null);
                    setPrompt('');
                    setGeneratedResult(null);
                  }}
                  style={styles.createAnotherBtn}
                >
                  <Ionicons name="add-circle" size={18} color={Colors.primary} />
                  <Text style={styles.createAnotherText}>Create Another</Text>
                </Pressable>
              </Animated.View>
            )}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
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
  creditHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F5D68E',
  },
  creditHeaderText: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 15,
    color: '#C48A1A',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  creditCard: {
    backgroundColor: '#2C1810',
    borderRadius: 20,
    padding: 22,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  creditCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  creditIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(245, 166, 35, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditBalance: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 28,
    color: '#F5A623',
  },
  creditLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: -2,
  },
  creditStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  creditStatItem: {
    alignItems: 'center',
  },
  creditStatVal: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  creditStatLbl: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
  },
  creditStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  sectionTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 4,
  },
  sectionSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  genGrid: {
    gap: 8,
  },
  genSectionLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.textMuted,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 4,
  },
  genCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 14,
  },
  genCardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  genCardDisabled: {
    opacity: 0.45,
  },
  genIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genTextCol: {
    flex: 1,
  },
  genTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 2,
  },
  genDesc: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  genCostBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F5D68E',
  },
  genCostText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    color: '#C48A1A',
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  galleryItem: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  galleryType: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: '#FFFFFF',
  },
  promptHeader: {
    marginBottom: 20,
  },
  promptTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promptTypeLabel: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 22,
    color: Colors.text,
  },
  promptCost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F5D68E',
  },
  promptCostText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: '#C48A1A',
  },
  promptLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  promptInput: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
    marginBottom: 16,
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
  },
  generateBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  generateBtnDisabled: {
    opacity: 0.5,
  },
  generateBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  genLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginTop: 4,
  },
  resultImageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F5E6D3',
    position: 'relative',
  },
  resultImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlayLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245, 230, 211, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultDesc: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    padding: 16,
    paddingBottom: 8,
  },
  createAnotherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    marginTop: 8,
  },
  createAnotherText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.primary,
  },
});
