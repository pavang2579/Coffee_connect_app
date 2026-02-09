import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useApp } from '@/lib/app-context';
import { MENU, EXTRAS, SIZES, MenuItem } from '@/lib/coffee-menu';
import DrinkCard from '@/components/DrinkCard';

type Category = 'hot' | 'cold' | 'specialty';

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const { placeOrder } = useApp();
  const { shopId, shopName } = useLocalSearchParams<{ shopId?: string; shopName?: string }>();
  const [selectedDrink, setSelectedDrink] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState('medium');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>('hot');
  const [isOrdering, setIsOrdering] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const filteredDrinks = MENU.filter(d => d.category === activeCategory);

  const totalPrice = useMemo(() => {
    if (!selectedDrink) return 0;
    const sizeMultiplier = SIZES.find(s => s.id === selectedSize)?.multiplier || 1;
    const extrasTotal = selectedExtras.reduce((sum, id) => {
      const extra = EXTRAS.find(e => e.id === id);
      return sum + (extra?.price || 0);
    }, 0);
    return selectedDrink.price * sizeMultiplier + extrasTotal;
  }, [selectedDrink, selectedSize, selectedExtras]);

  const toggleExtra = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedExtras(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleOrder = async () => {
    if (!selectedDrink || isOrdering) return;
    setIsOrdering(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const order = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      drinkName: selectedDrink.name,
      drinkIcon: selectedDrink.iconName,
      size: selectedSize as 'small' | 'medium' | 'large',
      extras: selectedExtras,
      status: 'pending' as const,
      createdAt: Date.now(),
      shopId: shopId || undefined,
    };

    await placeOrder(order);
    router.replace({ pathname: '/matching', params: { orderId: order.id, drinkName: selectedDrink.name, shopId: shopId || '' } });
  };

  const categories: { id: Category; label: string; icon: string }[] = [
    { id: 'hot', label: 'Hot', icon: 'flame' },
    { id: 'cold', label: 'Cold', icon: 'snow' },
    { id: 'specialty', label: 'Specialty', icon: 'sparkles' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{shopName || 'Order Coffee'}</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: selectedDrink ? 120 + insets.bottom + webBottomInset : insets.bottom + webBottomInset + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.categoryRow}>
          {categories.map(cat => (
            <Pressable
              key={cat.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveCategory(cat.id);
              }}
              style={[
                styles.categoryBtn,
                activeCategory === cat.id && styles.categoryBtnActive,
              ]}
            >
              <Ionicons
                name={cat.icon as keyof typeof Ionicons.glyphMap}
                size={16}
                color={activeCategory === cat.id ? '#FFFFFF' : Colors.textSecondary}
              />
              <Text style={[
                styles.categoryText,
                activeCategory === cat.id && styles.categoryTextActive,
              ]}>
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.drinkGrid}>
          {filteredDrinks.map((drink, index) => (
            <Animated.View
              key={drink.id}
              entering={Platform.OS !== 'web' ? FadeInDown.delay(index * 60).springify() : undefined}
              style={styles.drinkCardWrapper}
            >
              <DrinkCard
                item={drink}
                selected={selectedDrink?.id === drink.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedDrink(selectedDrink?.id === drink.id ? null : drink);
                }}
              />
            </Animated.View>
          ))}
        </View>

        {selectedDrink && (
          <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}>
            <Text style={styles.sectionLabel}>Size</Text>
            <View style={styles.sizeRow}>
              {SIZES.map(size => (
                <Pressable
                  key={size.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedSize(size.id);
                  }}
                  style={[
                    styles.sizeBtn,
                    selectedSize === size.id && styles.sizeBtnActive,
                  ]}
                >
                  <Text style={[
                    styles.sizeLabel,
                    selectedSize === size.id && styles.sizeLabelActive,
                  ]}>
                    {size.label}
                  </Text>
                  <Text style={[
                    styles.sizePrice,
                    selectedSize === size.id && styles.sizePriceActive,
                  ]}>
                    ${(selectedDrink.price * size.multiplier).toFixed(2)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Extras</Text>
            <View style={styles.extrasGrid}>
              {EXTRAS.map(extra => {
                const isSelected = selectedExtras.includes(extra.id);
                return (
                  <Pressable
                    key={extra.id}
                    onPress={() => toggleExtra(extra.id)}
                    style={[
                      styles.extraChip,
                      isSelected && styles.extraChipActive,
                    ]}
                  >
                    <Text style={[styles.extraName, isSelected && styles.extraNameActive]}>
                      {extra.name}
                    </Text>
                    <Text style={[styles.extraPrice, isSelected && styles.extraPriceActive]}>
                      +${extra.price.toFixed(2)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {selectedDrink && (
        <Animated.View
          entering={Platform.OS !== 'web' ? FadeInDown.springify() : undefined}
          style={[styles.bottomBar, { paddingBottom: insets.bottom + webBottomInset + 12 }]}
        >
          <View style={styles.bottomInfo}>
            <Text style={styles.bottomDrink}>{selectedDrink.name}</Text>
            <Text style={styles.bottomPrice}>${totalPrice.toFixed(2)}</Text>
          </View>
          <Pressable
            onPress={handleOrder}
            disabled={isOrdering}
            style={({ pressed }) => [
              styles.orderBtn,
              pressed && styles.orderBtnPressed,
              isOrdering && styles.orderBtnDisabled,
            ]}
          >
            <Text style={styles.orderBtnText}>
              {isOrdering ? 'Placing Order...' : 'Order & Find Match'}
            </Text>
            <Ionicons name="people" size={18} color="#FFFFFF" />
          </Pressable>
        </Animated.View>
      )}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  categoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  categoryBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  drinkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  drinkCardWrapper: {
    width: '48%',
  },
  sectionLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
    marginTop: 8,
  },
  sizeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  sizeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
  },
  sizeBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.warmLight,
  },
  sizeLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 2,
  },
  sizeLabelActive: {
    color: Colors.primary,
  },
  sizePrice: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  sizePriceActive: {
    color: Colors.primaryLight,
  },
  extrasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  extraChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  extraChipActive: {
    backgroundColor: Colors.warmLight,
    borderColor: Colors.primary,
  },
  extraName: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.text,
  },
  extraNameActive: {
    color: Colors.primaryDark,
  },
  extraPrice: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
  },
  extraPriceActive: {
    color: Colors.primary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  bottomInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bottomDrink: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 15,
    color: Colors.textSecondary,
  },
  bottomPrice: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 22,
    color: Colors.text,
  },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  orderBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  orderBtnDisabled: {
    opacity: 0.6,
  },
  orderBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
});
