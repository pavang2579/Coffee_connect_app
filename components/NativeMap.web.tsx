import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';

export default function NativeMap() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Map view is available on your phone via Expo Go</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  text: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
