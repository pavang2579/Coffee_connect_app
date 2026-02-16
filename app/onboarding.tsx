import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { INTERESTS, Interest } from '@/lib/interests';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile, auth } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(auth?.replitUsername || '');
  const [bio, setBio] = useState('');
  const [favoriteOrder, setFavoriteOrder] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const totalSteps = 4;

  const canNext = () => {
    if (step === 0) return name.trim().length >= 2;
    if (step === 1) return true;
    if (step === 2) return selectedInterests.length >= 2;
    if (step === 3) return true;
    return false;
  };

  const toggleInterest = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedInterests(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : prev.length < 8
          ? [...prev, id]
          : prev
    );
  };

  const pickPhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleNext = async () => {
    if (!canNext()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (step < totalSteps - 1) {
      setStep(step + 1);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const profile = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      bio: bio.trim() || 'Coffee lover',
      favoriteOrder: favoriteOrder.trim() || 'Latte',
      avatar: name.charAt(0).toUpperCase(),
      photoUri,
      interests: selectedInterests,
      phoneNumber: auth?.phoneNumber || '',
      createdAt: Date.now(),
    };
    await saveProfile(profile);
    router.replace('/');
  };

  const handleBack = () => {
    if (step > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStep(step - 1);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <Text style={styles.stepTitle}>What's your name?</Text>
            <Text style={styles.stepSubtitle}>This is how your coffee match will know you</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Your Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Aarav"
                placeholderTextColor={Colors.textMuted}
                value={name}
                onChangeText={setName}
                autoFocus
                autoCapitalize="words"
                maxLength={30}
              />
            </View>
          </Animated.View>
        );

      case 1:
        return (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <Text style={styles.stepTitle}>Tell us about you</Text>
            <Text style={styles.stepSubtitle}>Help your match start a conversation</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Short Bio</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="e.g. Software engineer who loves filter coffee"
                placeholderTextColor={Colors.textMuted}
                value={bio}
                onChangeText={setBio}
                multiline
                maxLength={120}
                autoFocus
              />
              <Text style={styles.charCount}>{bio.length}/120</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Go-to Coffee Order</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Oat Milk Latte"
                placeholderTextColor={Colors.textMuted}
                value={favoriteOrder}
                onChangeText={setFavoriteOrder}
                maxLength={40}
              />
            </View>
          </Animated.View>
        );

      case 2:
        return (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <Text style={styles.stepTitle}>Your interests</Text>
            <Text style={styles.stepSubtitle}>
              Pick at least 2 (up to 8) to help us find great matches
            </Text>
            <View style={styles.interestsGrid}>
              {INTERESTS.map((interest: Interest) => {
                const isSelected = selectedInterests.includes(interest.id);
                return (
                  <Pressable
                    key={interest.id}
                    onPress={() => toggleInterest(interest.id)}
                    style={[
                      styles.interestChip,
                      isSelected && styles.interestChipActive,
                    ]}
                  >
                    <Ionicons
                      name={interest.icon as keyof typeof Ionicons.glyphMap}
                      size={16}
                      color={isSelected ? '#FFFFFF' : Colors.textSecondary}
                    />
                    <Text style={[
                      styles.interestLabel,
                      isSelected && styles.interestLabelActive,
                    ]}>
                      {interest.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.selectedCount}>
              {selectedInterests.length}/8 selected
            </Text>
          </Animated.View>
        );

      case 3:
        return (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <Text style={styles.stepTitle}>Add a photo</Text>
            <Text style={styles.stepSubtitle}>Optional, but it helps your match recognize you</Text>
            <Pressable onPress={pickPhoto} style={styles.photoPickerContainer}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="camera" size={36} color={Colors.textMuted} />
                  <Text style={styles.photoPlaceholderText}>Tap to add photo</Text>
                </View>
              )}
            </Pressable>
            {photoUri && (
              <Pressable onPress={() => setPhotoUri(undefined)} style={styles.removePhotoBtn}>
                <Ionicons name="close-circle" size={16} color={Colors.error} />
                <Text style={styles.removePhotoText}>Remove photo</Text>
              </Pressable>
            )}
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        {step > 0 ? (
          <Pressable onPress={handleBack} style={styles.headerBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </Pressable>
        ) : (
          <View style={styles.headerBtn} />
        )}
        <View style={styles.progressRow}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i <= step && styles.progressDotActive,
                i === step && styles.progressDotCurrent,
              ]}
            />
          ))}
        </View>
        <View style={styles.headerBtn} />
      </View>

      {step === 2 ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>
      ) : (
        <KeyboardAwareScrollViewCompat
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 100 }]}
          bottomOffset={40}
        >
          {renderStep()}
        </KeyboardAwareScrollViewCompat>
      )}

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 12 }]}>
        <Pressable
          onPress={handleNext}
          disabled={!canNext()}
          style={({ pressed }) => [
            styles.nextBtn,
            !canNext() && styles.nextBtnDisabled,
            pressed && canNext() && styles.nextBtnPressed,
          ]}
        >
          <Text style={[styles.nextBtnText, !canNext() && styles.nextBtnTextDisabled]}>
            {step === totalSteps - 1 ? "Let's go!" : 'Continue'}
          </Text>
          <Ionicons
            name={step === totalSteps - 1 ? 'checkmark' : 'arrow-forward'}
            size={20}
            color={canNext() ? '#FFFFFF' : Colors.textMuted}
          />
        </Pressable>
        {step === 3 && (
          <Pressable onPress={handleNext} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip for now</Text>
          </Pressable>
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
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.cardBorder,
  },
  progressDotActive: {
    backgroundColor: Colors.primaryLight,
  },
  progressDotCurrent: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  stepTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 28,
    color: Colors.text,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 32,
    lineHeight: 22,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
  },
  interestChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  interestLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.text,
  },
  interestLabelActive: {
    color: '#FFFFFF',
  },
  selectedCount: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 16,
  },
  photoPickerContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  photoPreview: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.warm,
  },
  photoPlaceholder: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.cardBorder,
    borderStyle: 'dashed',
  },
  photoPlaceholderText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 8,
  },
  removePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
  },
  removePhotoText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.error,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 12,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
  },
  nextBtnDisabled: {
    backgroundColor: Colors.cardBorder,
  },
  nextBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  nextBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  nextBtnTextDisabled: {
    color: Colors.textMuted,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
