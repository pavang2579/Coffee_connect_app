import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useApp();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [favoriteOrder, setFavoriteOrder] = useState('');
  const [step, setStep] = useState(0);

  const canProceed = step === 0 ? name.trim().length >= 2 : true;
  const canFinish = name.trim().length >= 2;

  const handleNext = async () => {
    if (step === 0 && canProceed) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStep(1);
      return;
    }
    if (step === 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const profile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: name.trim(),
        bio: bio.trim() || 'Coffee lover',
        favoriteOrder: favoriteOrder.trim() || 'Latte',
        avatar: name.charAt(0).toUpperCase(),
        createdAt: Date.now(),
      };
      await saveProfile(profile);
      router.replace('/');
    }
  };

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 20) }]}
        bottomOffset={40}
      >
        <View style={styles.iconRow}>
          <View style={styles.coffeeCup}>
            <Ionicons name="cafe" size={40} color={Colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>
          {step === 0 ? "What's your name?" : "Tell us about you"}
        </Text>
        <Text style={styles.subtitle}>
          {step === 0
            ? "This is how your coffee match will know you"
            : "Help your match start a conversation"
          }
        </Text>

        {step === 0 ? (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Your Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Alex"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
              autoCapitalize="words"
              returnKeyType="next"
              maxLength={30}
            />
          </View>
        ) : (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Short Bio</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="e.g. Morning coffee enthusiast"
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
              <Text style={styles.label}>Go-to Order</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Oat Milk Latte"
                placeholderTextColor={Colors.textMuted}
                value={favoriteOrder}
                onChangeText={setFavoriteOrder}
                maxLength={40}
              />
            </View>
          </>
        )}

        <Pressable
          onPress={handleNext}
          disabled={!canProceed}
          style={({ pressed }) => [
            styles.button,
            !canProceed && styles.buttonDisabled,
            pressed && canProceed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.buttonText, !canProceed && styles.buttonTextDisabled]}>
            {step === 0 ? 'Continue' : "Let's go"}
          </Text>
          <Ionicons
            name="arrow-forward"
            size={20}
            color={canProceed ? '#FFFFFF' : Colors.textMuted}
          />
        </Pressable>

        {step === 1 && (
          <Pressable onPress={() => setStep(0)} style={styles.backButton}>
            <Ionicons name="arrow-back" size={16} color={Colors.textSecondary} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        )}

        <View style={styles.dots}>
          <View style={[styles.dot, step === 0 && styles.dotActive]} />
          <View style={[styles.dot, step === 1 && styles.dotActive]} />
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  iconRow: {
    alignItems: 'center',
    marginBottom: 32,
  },
  coffeeCup: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 28,
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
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
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 12,
  },
  buttonDisabled: {
    backgroundColor: Colors.cardBorder,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  buttonTextDisabled: {
    color: Colors.textMuted,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    padding: 8,
  },
  backText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.cardBorder,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
});
