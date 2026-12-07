import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { localImages } from '../data/imageMap';
import { Product } from '../components/ProductCard';

export default function WishlistScreen() {
  const router = useRouter();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart, totalCount } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleMoveToCart = (product: Product) => {
    addToCart(product);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>LISTA DE DESEADOS</Text>

        <View style={styles.headerRight}>
          {wishlist.length > 0 && (
            <TouchableOpacity onPress={clearWishlist} style={styles.clearBtn}>
              <Ionicons name="trash-outline" size={20} color="#ff5252" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => router.push('/cart')}
            activeOpacity={0.8}
          >
            <Ionicons name="cart-outline" size={18} color="#000" />
            <View style={styles.cartBadge}>
              <Text style={styles.cartText}>{totalCount}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {wishlist.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={70} color="#444" />
          <Text style={styles.emptyTitle}>Tu lista de deseados está vacía</Text>
          <Text style={styles.emptySubtitle}>
            Guarda tus prendas favoritas con el corazón para verlas o comprarlas luego.
          </Text>
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.exploreButtonText}>DESCUBRIR PRENDAS</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const imageSrc = localImages[item.imageKey];
            const isJustAdded = addedId === item.id;
            return (
              <View style={styles.itemCard}>
                <TouchableOpacity
                  onPress={() => router.push(`/product/${item.id}` as any)}
                  activeOpacity={0.85}
                >
                  {imageSrc && (
                    <Image
                      source={imageSrc}
                      style={[
                        styles.itemImage,
                        item.imageBg === 'transparent' && { backgroundColor: 'transparent' },
                      ]}
                      resizeMode={item.imageResizeMode === 'contain' ? 'contain' : 'cover'}
                    />
                  )}
                </TouchableOpacity>

                <View style={styles.itemDetails}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemBrand}>{item.marca.toUpperCase()}</Text>
                    <TouchableOpacity
                      onPress={() => removeFromWishlist(item.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityLabel="Quitar de deseados"
                    >
                      <Ionicons name="heart" size={20} color="#ef4444" />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => router.push(`/product/${item.id}` as any)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.nombre}
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.itemPrice}>{item.precio.toFixed(2)} €</Text>

                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={[styles.addCartBtn, isJustAdded && styles.addCartBtnSuccess]}
                      onPress={() => handleMoveToCart(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={isJustAdded ? 'checkmark-circle' : 'cart-outline'}
                        size={15}
                        color={isJustAdded ? '#052e16' : '#000'}
                      />
                      <Text
                        style={[
                          styles.addCartBtnText,
                          isJustAdded && styles.addCartBtnTextSuccess,
                        ]}
                      >
                        {isJustAdded ? '¡Añadido!' : 'Añadir al carrito'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => removeFromWishlist(item.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="trash-outline" size={16} color="#ff5252" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 14,
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  backButton: { padding: 4 },
  headerTitle: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 15,
    color: '#fff',
    letterSpacing: 1.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  clearBtn: { padding: 4 },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 18,
    gap: 5,
  },
  cartBadge: {
    backgroundColor: '#000',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartText: {
    fontFamily: 'Montserrat_700Bold',
    color: '#fff',
    fontSize: 11,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 18,
    color: '#fff',
    marginTop: 18,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  exploreButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  exploreButtonText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 12,
    color: '#000',
    letterSpacing: 1,
  },
  listContent: {
    padding: 12,
    paddingBottom: 24,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#282828',
    gap: 12,
  },
  itemImage: {
    width: 85,
    height: 108,
    borderRadius: 6,
    backgroundColor: '#f2f2f2',
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemBrand: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 10,
    color: '#888',
    letterSpacing: 1,
  },
  itemName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
    color: '#fff',
    marginTop: 2,
  },
  itemPrice: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 15,
    color: '#fff',
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  addCartBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    gap: 6,
  },
  addCartBtnSuccess: {
    backgroundColor: '#4ade80',
  },
  addCartBtnText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 11,
    color: '#000',
  },
  addCartBtnTextSuccess: {
    color: '#052e16',
  },
  removeBtn: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.25)',
  },
});
