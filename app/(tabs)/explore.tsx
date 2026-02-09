import { useState, useMemo } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { BENGALURU_COFFEE_SHOPS, CoffeeShop } from '@/lib/coffee-shops';
import { useApp } from '@/lib/app-context';
import NativeMap from '@/components/NativeMap';

type ViewMode = 'map' | 'list';

function ShopCard({ shop, index }: { shop: CoffeeShop; index: number }) {
  return (
    <Animated.View entering={Platform.OS !== 'web' ? FadeInDown.delay(index * 60).springify() : undefined}>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: '/order', params: { shopId: shop.id, shopName: shop.name } });
        }}
        style={({ pressed }) => [
          styles.shopCard,
          pressed && styles.shopCardPressed,
        ]}
      >
        <View style={styles.shopCardLeft}>
          <View style={[styles.shopIcon, { backgroundColor: shop.priceLevel === 3 ? Colors.accent : shop.priceLevel === 1 ? '#81C784' : Colors.warm }]}>
            <Ionicons name="cafe" size={22} color={shop.priceLevel === 3 ? '#FFFFFF' : Colors.secondary} />
          </View>
          <View style={styles.shopInfo}>
            <Text style={styles.shopName} numberOfLines={1}>{shop.name}</Text>
            <Text style={styles.shopArea}>{shop.area}</Text>
            <View style={styles.shopMeta}>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={11} color="#FFA000" />
                <Text style={styles.ratingText}>{shop.rating}</Text>
              </View>
              <Text style={styles.shopSpeciality} numberOfLines={1}>{shop.speciality}</Text>
            </View>
          </View>
        </View>
        <View style={styles.shopCardRight}>
          <View style={styles.activeUsersChip}>
            <View style={styles.activeDot} />
            <Text style={styles.activeUsersText}>{shop.activeUsers}</Text>
          </View>
          <Text style={styles.priceText}>{'$'.repeat(shop.priceLevel)}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>(Platform.OS === 'web' ? 'list' : 'map');
  const [sortBy, setSortBy] = useState<'active' | 'rating' | 'price'>('active');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const sortedShops = useMemo(() => {
    const shops = [...BENGALURU_COFFEE_SHOPS];
    if (sortBy === 'active') return shops.sort((a, b) => b.activeUsers - a.activeUsers);
    if (sortBy === 'rating') return shops.sort((a, b) => b.rating - a.rating);
    return shops.sort((a, b) => a.priceLevel - b.priceLevel);
  }, [sortBy]);

  const totalActive = BENGALURU_COFFEE_SHOPS.reduce((sum, s) => sum + s.activeUsers, 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Hey, {profile?.name || 'there'}</Text>
          <View style={styles.activeSummary}>
            <View style={styles.activeDotLarge} />
            <Text style={styles.activeText}>{totalActive} people grabbing coffee</Text>
          </View>
        </View>
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setViewMode('map'); }}
            style={[styles.toggleBtn, viewMode === 'map' && styles.toggleBtnActive]}
          >
            <Ionicons name="map" size={18} color={viewMode === 'map' ? '#FFFFFF' : Colors.textSecondary} />
          </Pressable>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setViewMode('list'); }}
            style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]}
          >
            <Ionicons name="list" size={18} color={viewMode === 'list' ? '#FFFFFF' : Colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {viewMode === 'map' ? (
        <NativeMap />
      ) : (
        <>
          <View style={styles.sortRow}>
            {[
              { id: 'active' as const, label: 'Most Active', icon: 'people' },
              { id: 'rating' as const, label: 'Top Rated', icon: 'star' },
              { id: 'price' as const, label: 'Budget', icon: 'wallet' },
            ].map(s => (
              <Pressable
                key={s.id}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSortBy(s.id); }}
                style={[styles.sortChip, sortBy === s.id && styles.sortChipActive]}
              >
                <Ionicons
                  name={s.icon as keyof typeof Ionicons.glyphMap}
                  size={13}
                  color={sortBy === s.id ? '#FFFFFF' : Colors.textSecondary}
                />
                <Text style={[styles.sortText, sortBy === s.id && styles.sortTextActive]}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <FlatList
            data={sortedShops}
            keyExtractor={item => item.id}
            renderItem={({ item, index }) => <ShopCard shop={item} index={index} />}
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 20 }]}
            showsVerticalScrollIndicator={false}
          />
        </>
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 24,
    color: Colors.text,
  },
  activeSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  activeDotLarge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  activeText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  toggleBtn: {
    width: 36,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: Colors.primary,
  },
  sortRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 12,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sortChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sortText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  sortTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
  },
  shopCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  shopCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  shopCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  shopIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopInfo: {
    flex: 1,
  },
  shopName: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 2,
  },
  shopArea: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  shopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: '#FFA000',
  },
  shopSpeciality: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    flex: 1,
  },
  shopCardRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  activeUsersChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  activeUsersText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    color: '#2E7D32',
  },
  priceText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.textMuted,
  },
});
