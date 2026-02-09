import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import Colors from '@/constants/colors';
import { BENGALURU_COFFEE_SHOPS, BENGALURU_CENTER } from '@/lib/coffee-shops';
import { router } from 'expo-router';

export default function NativeMap() {
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={BENGALURU_CENTER}
        showsUserLocation
        showsMyLocationButton
      >
        {BENGALURU_COFFEE_SHOPS.map((shop) => (
          <Marker
            key={shop.id}
            coordinate={{ latitude: shop.latitude, longitude: shop.longitude }}
            pinColor={Colors.primary}
          >
            <Callout
              onPress={() => {
                router.push({ pathname: '/order', params: { shopId: shop.id, shopName: shop.name } });
              }}
            >
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{shop.name}</Text>
                <Text style={styles.calloutArea}>{shop.area}</Text>
                <View style={styles.calloutRow}>
                  <View style={styles.calloutActiveDot} />
                  <Text style={styles.calloutActive}>{shop.activeUsers} here now</Text>
                </View>
                <Text style={styles.calloutSpec}>{shop.speciality}</Text>
                <Text style={styles.calloutTap}>Tap to order</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  callout: {
    padding: 8,
    minWidth: 160,
  },
  calloutTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  calloutArea: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  calloutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  calloutActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  calloutActive: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: Colors.success,
  },
  calloutSpec: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  calloutTap: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: Colors.primary,
  },
});
