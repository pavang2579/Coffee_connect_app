import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';

const AVATAR_COLORS = [
  '#E57373', '#F06292', '#BA68C8', '#9575CD',
  '#7986CB', '#64B5F6', '#4FC3F7', '#4DD0E1',
  '#4DB6AC', '#81C784', '#AED581', '#DCE775',
  '#FFD54F', '#FFB74D', '#FF8A65', '#A1887F',
];

interface AvatarProps {
  letter: string;
  size?: number;
  name?: string;
}

export default function Avatar({ letter, size = 48, name }: AvatarProps) {
  const colorIndex = letter.charCodeAt(0) % AVATAR_COLORS.length;
  const bgColor = AVATAR_COLORS[colorIndex];
  const displayLetter = name ? name.charAt(0).toUpperCase() : letter.toUpperCase();
  const fontSize = size * 0.4;

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor }]}>
      <Text style={[styles.letter, { fontSize }]}>{displayLetter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    color: '#FFFFFF',
    fontFamily: 'Nunito_700Bold',
  },
});
