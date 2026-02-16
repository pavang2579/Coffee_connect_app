import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { getApiUrl } from '@/lib/query-client';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { saveAuth } = useApp();
  const [showPhoneAuth, setShowPhoneAuth] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode] = useState('+91');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const isValid = phoneNumber.replace(/\D/g, '').length === 10;

  const handleReplitLogin = async () => {
    setIsLoggingIn(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const baseUrl = getApiUrl();
      const loginUrl = new URL('/__repl/auth/login', baseUrl).toString();

      if (Platform.OS === 'web') {
        const popup = window.open(loginUrl, '_blank', 'width=500,height=600');

        const checkAuth = async () => {
          try {
            const res = await fetch(new URL('/api/auth/me', baseUrl).toString(), {
              credentials: 'include',
            });
            if (res.ok) {
              const data = await res.json();
              if (popup && !popup.closed) popup.close();
              await saveAuth({
                phoneNumber: '',
                isVerified: true,
                verifiedAt: Date.now(),
                replitUserId: data.id,
                replitUsername: data.username,
                replitProfileImage: data.profileImage,
              });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.replace('/onboarding');
              return true;
            }
          } catch {}
          return false;
        };

        const poll = setInterval(async () => {
          const success = await checkAuth();
          if (success || (popup && popup.closed)) {
            clearInterval(poll);
            setIsLoggingIn(false);
            if (!success && popup?.closed) {
              const finalCheck = await checkAuth();
              if (!finalCheck) setIsLoggingIn(false);
            }
          }
        }, 1500);
      } else {
        await WebBrowser.openBrowserAsync(loginUrl);

        const res = await fetch(new URL('/api/auth/me', baseUrl).toString(), {
          credentials: 'include',
        });

        if (res.ok) {
          const data = await res.json();
          await saveAuth({
            phoneNumber: '',
            isVerified: true,
            verifiedAt: Date.now(),
            replitUserId: data.id,
            replitUsername: data.username,
            replitProfileImage: data.profileImage,
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.replace('/onboarding');
        }
        setIsLoggingIn(false);
      }
    } catch (err) {
      console.error('Replit login error:', err);
      setIsLoggingIn(false);
    }
  };

  const handlePhoneContinue = () => {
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
          <Text style={styles.title}>Welcome to SipVibe</Text>
          <Text style={styles.subtitle}>
            Meet new people over coffee. Sign in to get started.
          </Text>
        </Animated.View>

        <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(300).springify() : undefined}>
          <Pressable
            onPress={handleReplitLogin}
            disabled={isLoggingIn}
            style={({ pressed }) => [
              styles.replitButton,
              pressed && styles.replitButtonPressed,
              isLoggingIn && styles.replitButtonDisabled,
            ]}
            testID="replit-login-btn"
          >
            {isLoggingIn ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="logo-react" size={20} color="#FFFFFF" />
            )}
            <Text style={styles.replitButtonText}>
              {isLoggingIn ? 'Signing in...' : 'Sign in with Replit'}
            </Text>
          </Pressable>
        </Animated.View>

        {!showPhoneAuth ? (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(400).springify() : undefined}>
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              onPress={() => setShowPhoneAuth(true)}
              style={({ pressed }) => [styles.altButton, pressed && { opacity: 0.8 }]}
            >
              <Ionicons name="call-outline" size={18} color={Colors.primary} />
              <Text style={styles.altButtonText}>Use phone number</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or sign in with phone</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.inputGroup}>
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
                />
              </View>
            </View>

            <Pressable
              onPress={handlePhoneContinue}
              disabled={!isValid}
              style={({ pressed }) => [
                styles.phoneButton,
                !isValid && styles.phoneButtonDisabled,
                pressed && isValid && styles.phoneButtonPressed,
              ]}
            >
              <Text style={[styles.phoneButtonText, !isValid && styles.phoneButtonTextDisabled]}>
                Send Verification Code
              </Text>
              <Ionicons
                name="arrow-forward"
                size={20}
                color={isValid ? Colors.primary : Colors.textMuted}
              />
            </Pressable>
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
  replitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D101E',
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  replitButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  replitButtonDisabled: {
    opacity: 0.7,
  },
  replitButtonText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.cardBorder,
  },
  dividerText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
  },
  altButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
  },
  altButtonText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 15,
    color: Colors.primary,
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
  phoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.warmLight,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
  },
  phoneButtonDisabled: {
    opacity: 0.5,
  },
  phoneButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  phoneButtonText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: Colors.primary,
  },
  phoneButtonTextDisabled: {
    color: Colors.textMuted,
  },
});
