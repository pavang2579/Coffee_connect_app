import { View, Text, StyleSheet, Platform } from 'react-native';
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
              tooltip
              onPress={() => {
                router.push({ pathname: '/order', params: { shopId: shop.id, shopName: shop.name } });
              }}
            >
              <View style={styles.calloutBubble}>
                <View style={styles.calloutContent}>
                  <Text style={styles.calloutTitle} numberOfLines={1}>{shop.name}</Text>
                  <Text style={styles.calloutArea} numberOfLines={1}>{shop.area}</Text>
                  <View style={styles.calloutRow}>
                    <View style={styles.calloutActiveDot} />
                    <Text style={styles.calloutActive}>{shop.activeUsers} here now</Text>
                  </View>
                  <Text style={styles.calloutSpec} numberOfLines={1}>{shop.speciality}</Text>
                  <View style={styles.calloutBtn}>
                    <Text style={styles.calloutBtnText}>Tap to order</Text>
                  </View>
                </View>
                <View style={styles.calloutArrow} />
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
  calloutBubble: {
    alignItems: 'center',
  },
  calloutContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    width: 200,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.18,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  calloutArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
    marginTop: -1,
  },
  calloutTitle: {
    fontWeight: '700',
    fontSize: 15,
    color: '#1A1A1A',
    marginBottom: 2,
  },
  calloutArea: {
    fontSize: 12,
    color: '#777777',
    marginBottom: 8,
  },
  calloutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  calloutActiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  calloutActive: {
    fontWeight: '600',
    fontSize: 12,
    color: '#4CAF50',
  },
  calloutSpec: {
    fontSize: 11,
    color: '#999999',
    marginBottom: 10,
  },
  calloutBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  calloutBtnText: {
    fontWeight: '700',
    fontSize: 12,
    color: '#FFFFFF',
  },
});
