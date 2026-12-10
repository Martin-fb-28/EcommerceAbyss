import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  StatusBar,
  TouchableOpacity,
  Image,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { localImages } from '../data/imageMap';
import { Product } from '../components/ProductCard';

export default function WishlistScreen() {
  const router = useRouter();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart, totalCount } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const handleMoveToCart = (product: Product) => {
    addToCart(product);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  const handleClearConfirm = () => {
    if (wishlist.length === 0) return;
    setShowClearModal(true);
  };

  const confirmDeleteProduct = () => {
    if (productToDelete) {
      removeFromWishlist(productToDelete);
      setProductToDelete(null);
    }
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
            <TouchableOpacity onPress={handleClearConfirm} style={styles.clearBtn}>
              <Ionicons name="trash-outline" size={20} color="#ff5252" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => router.push('/cart')}
            activeOpacity={0.8}
          >
            <Feather name="shopping-bag" size={17} color="#000" />
            <View style={styles.cartBadge}>
              <Text style={styles.cartText}>{totalCount}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {wishlist.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="cards-heart-outline" size={70} color="#444" />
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
                      style={styles.itemImage}
                      resizeMode={item.imageResizeMode === 'contain' ? 'contain' : 'cover'}
                    />
                  )}
                </TouchableOpacity>

                <View style={styles.itemDetails}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemBrand}>{item.marca.toUpperCase()}</Text>
                    <TouchableOpacity
                      onPress={() => setProductToDelete(item.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityLabel="Quitar de deseados"
                    >
                      <MaterialCommunityIcons name="cards-heart" size={20} color="#ef4444" />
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
                      {isJustAdded ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={15}
                          color="#052e16"
                        />
                      ) : (
                        <Feather
                          name="shopping-bag"
                          size={14}
                          color="#000"
                        />
                      )}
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
                      onPress={() => setProductToDelete(item.id)}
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

      {/* Modal: vaciar lista de deseados */}
      <Modal
        transparent
        animationType="fade"
        visible={showClearModal}
        onRequestClose={() => setShowClearModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="trash-outline" size={36} color="#ff5252" style={{ marginBottom: 12 }} />
            <Text style={styles.modalTitle}>Vaciar lista de deseados</Text>
            <Text style={styles.modalMessage}>
              ¿Estás seguro de que quieres eliminar todos los productos de tu lista de deseados?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowClearModal(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={() => {
                  clearWishlist();
                  setShowClearModal(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.modalConfirmText}>Vaciar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: eliminar producto de deseados */}
      <Modal
        transparent
        animationType="fade"
        visible={productToDelete !== null}
        onRequestClose={() => setProductToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="heart-dislike-outline" size={36} color="#ff5252" style={{ marginBottom: 12 }} />
            <Text style={styles.modalTitle}>Eliminar de deseados</Text>
            <Text style={styles.modalMessage}>
              ¿Estás seguro de que quieres eliminar este producto de tu lista de deseados?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setProductToDelete(null)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={confirmDeleteProduct}
                activeOpacity={0.8}
              >
                <Text style={styles.modalConfirmText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  modalBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2e2e2e',
  },
  modalTitle: {
    fontFamily: 'Montserrat_700Bold',
    color: '#fff',
    fontSize: 17,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalMessage: {
    fontFamily: 'Montserrat_400Regular',
    color: '#aaa',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#2b2b2b',
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  modalCancelText: {
    fontFamily: 'Montserrat_600SemiBold',
    color: '#ccc',
    fontSize: 13,
  },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#3a1010',
    borderWidth: 1,
    borderColor: '#6b1f1f',
  },
  modalConfirmText: {
    fontFamily: 'Montserrat_700Bold',
    color: '#ff5252',
    fontSize: 13,
  },
});
