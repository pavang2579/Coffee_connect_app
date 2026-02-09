import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { MenuItem } from '@/lib/coffee-menu';

interface DrinkCardProps {
  item: MenuItem;
  selected: boolean;
  onPress: () => void;
}

export default function DrinkCard({ item, selected, onPress }: DrinkCardProps) {
  const iconName = item.iconName as keyof typeof Ionicons.glyphMap;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.iconContainer, selected && styles.iconContainerSelected]}>
        <Ionicons
          name={iconName}
          size={24}
          color={selected ? '#FFFFFF' : Colors.primary}
        />
      </View>
      <Text style={[styles.name, selected && styles.nameSelected]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>
      <Text style={[styles.price, selected && styles.priceSelected]}>
        ${item.price.toFixed(2)}
      </Text>
      {selected && (
        <View style={styles.checkmark}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    width: '48%',
    borderWidth: 2,
    borderColor: Colors.cardBorder,
    marginBottom: 12,
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.warmLight,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  iconContainerSelected: {
    backgroundColor: Colors.primary,
  },
  name: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 4,
  },
  nameSelected: {
    color: Colors.primaryDark,
  },
  description: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  price: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: Colors.text,
  },
  priceSelected: {
    color: Colors.primary,
  },
  checkmark: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
});
