import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode] = useState('+91');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const isValid = phoneNumber.replace(/\D/g, '').length === 10;

  const handleContinue = () => {
    if (!isValid) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: '/verify',
      params: { phone: `${countryCode}${phoneNumber.replace(/\D/g, '')}` },
    });
  };

  const formatPhone = (input: string) => {
    const digits = input.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(digits);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.content}>
        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(100).springify() : undefined} style={styles.iconRow}>
          <View style={styles.iconBg}>
            <Ionicons name="cafe" size={44} color={Colors.primary} />
          </View>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(200).springify() : undefined}>
          <Text style={styles.title}>Welcome to BrewMeet</Text>
          <Text style={styles.subtitle}>
            Meet new people over coffee. Enter your phone number to get started.
          </Text>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(300).springify() : undefined} style={styles.inputGroup}>
          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.phoneRow}>
            <View style={styles.countryCode}>
              <Text style={styles.countryCodeText}>{countryCode}</Text>
            </View>
            <TextInput
              style={styles.phoneInput}
              placeholder="Enter your number"
              placeholderTextColor={Colors.textMuted}
              value={phoneNumber}
              onChangeText={formatPhone}
              keyboardType="phone-pad"
              maxLength={10}
              autoFocus
            />
          </View>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(400).springify() : undefined}>
          <Pressable
            onPress={handleContinue}
            disabled={!isValid}
            style={({ pressed }) => [
              styles.button,
              !isValid && styles.buttonDisabled,
              pressed && isValid && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.buttonText, !isValid && styles.buttonTextDisabled]}>
              Send Verification Code
            </Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={isValid ? '#FFFFFF' : Colors.textMuted}
            />
          </Pressable>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(500).springify() : undefined}>
          <Text style={styles.disclaimer}>
            We'll send you an SMS to verify your number. Standard rates may apply.
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  iconRow: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconBg: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 30,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
    paddingHorizontal: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
  },
  countryCode: {
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  countryCodeText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: Colors.text,
  },
  phoneInput: {
    flex: 1,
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
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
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
  disclaimer: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 18,
  },
});
