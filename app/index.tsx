import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { getApiUrl } from '@/lib/query-client';

export default function IndexScreen() {
  const { auth, profile, isLoading, saveAuth } = useApp();

  useEffect(() => {
    if (isLoading) return;

    const checkReplitAuth = async () => {
      if (auth?.isVerified) {
        if (!profile) {
          router.replace('/onboarding');
        } else {
          router.replace('/(tabs)/explore');
        }
        return;
      }

      try {
        const baseUrl = getApiUrl();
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
          router.replace('/onboarding');
          return;
        }
      } catch {}

      router.replace('/auth');
    };

    checkReplitAuth();
  }, [isLoading, auth, profile]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
