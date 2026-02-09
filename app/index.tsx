import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';

export default function IndexScreen() {
  const { auth, profile, isLoading } = useApp();

  useEffect(() => {
    if (isLoading) return;

    if (!auth?.isVerified) {
      router.replace('/auth');
    } else if (!profile) {
      router.replace('/onboarding');
    } else {
      router.replace('/(tabs)/explore');
    }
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
