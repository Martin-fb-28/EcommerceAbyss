import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  StatusBar,
  TextInput,
  TouchableOpacity,
  Pressable,
  Platform,
  Image,
  Animated,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import productosData from '../data/productos.json';
import { localImages } from '../data/imageMap';
import ProductCard, { Product } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ITEMS_PER_PAGE = 4;
const TYPE_FILTERS = [
  'Todos',
  'Camisas',
  'Camisetas',
  'Sudaderas',
  'Pantalones',
  'Shorts',
  'Abrigos',
  'Zapatos/Sneakers',
] as const;
const CLOTHING_SIZES = ['S', 'M', 'L', 'XL'] as const;
const SHOE_SIZES = ['39', '40', '41', '42', '43', '44', '45'] as const;

function getVisibleSizeFilters(selectedType: string): readonly string[] {
  if (selectedType === 'Zapatos/Sneakers') return SHOE_SIZES;
  if (selectedType === 'Todos') return [...CLOTHING_SIZES, ...SHOE_SIZES];
  return CLOTHING_SIZES;
}

function matchesProductType(product: Product, selectedType: string): boolean {
  if (selectedType === 'Todos') return true;
  if (selectedType === 'Shorts') {
    const nameLower = product.nombre.toLowerCase();
    return (
      product.categoria === 'Shorts' ||
      nameLower.includes('short') ||
      nameLower.includes('pantalón corto')
    );
  }
  return product.categoria === selectedType;
}

function matchesProductSize(product: Product, selectedSize: string | null): boolean {
  if (!selectedSize) return true;
  const availableSizes = product.tallas || ['S', 'M', 'L', 'XL'];
  const soldOutSizes = product.tallasAgotadas || [];
  return availableSizes.includes(selectedSize) && !soldOutSizes.includes(selectedSize);
}

interface FilterChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
  compact?: boolean;
}

function FilterChip({ label, active, onPress, compact = false }: FilterChipProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={({ pressed }) => [
        styles.filterChip,
        compact && styles.filterChipCompact,
        !active && isHovered && styles.filterChipHovered,
        active && styles.filterChipActive,
        pressed && styles.filterChipPressed,
      ]}
      accessibilityState={{ selected: active }}
    >
      <Text
        style={[
          styles.filterChipText,
          active && styles.filterChipTextActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface PaginationArrowButtonProps {
  direction: 'left' | 'right';
  disabled: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}

function PaginationArrowButton({
  direction,
  disabled,
  onPress,
  accessibilityLabel,
}: PaginationArrowButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onHoverIn={() => !disabled && setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      onPressIn={() => !disabled && setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      style={({ pressed }) => [
        styles.arrowButton,
        disabled && styles.arrowButtonDisabled,
        !disabled && isHovered && styles.arrowButtonHovered,
        !disabled && (isPressed || pressed) && styles.arrowButtonPressed,
      ]}
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons
        name={direction === 'left' ? 'chevron-back' : 'chevron-forward'}
        size={18}
        color={disabled ? '#444' : isHovered || isPressed ? '#fff' : '#ddd'}
      />
    </Pressable>
  );
}

export default function Index() {
  const router = useRouter();
  const { addToCart, totalCount } = useCart();
  const { wishlistCount } = useWishlist();
  const [searchText, setSearchText] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Todos');
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const flatListRef = useRef<FlatList>(null);
  const addedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimeoutRef.current) {
        clearTimeout(addedTimeoutRef.current);
      }
    };
  }, []);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setAddedMessage(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    if (addedTimeoutRef.current) {
      clearTimeout(addedTimeoutRef.current);
    }
    addedTimeoutRef.current = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => {
        setAddedMessage(false);
      });
    }, 2200);
  };

  const filteredProducts = productosData.filter((product) => {
    const query = searchText.toLowerCase();
    const matchesSearch =
      product.nombre.toLowerCase().includes(query) ||
      product.descripcion.toLowerCase().includes(query) ||
      product.marca.toLowerCase().includes(query);

    return (
      matchesSearch &&
      matchesProductType(product as Product, selectedType) &&
      matchesProductSize(product as Product, selectedSize)
    );
  });

  const hasActiveFilters =
    searchText.trim().length > 0 || selectedType !== 'Todos' || selectedSize !== null;

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const activePage = Math.min(currentPage, totalPages);

  const paginatedProducts = filteredProducts.slice(
    (activePage - 1) * ITEMS_PER_PAGE,
    activePage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
  };

  const resetScrollAndPage = () => {
    setCurrentPage(1);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  const handleSearchChange = (text: string) => {
    setSearchText(text);
    resetScrollAndPage();
  };

  const handleSelectType = (type: string) => {
    const nextType = selectedType === type && type !== 'Todos' ? 'Todos' : type;
    setSelectedType(nextType);
    const nextVisibleSizes = getVisibleSizeFilters(nextType);
    if (selectedSize && !nextVisibleSizes.includes(selectedSize)) {
      setSelectedSize(null);
    }
    resetScrollAndPage();
  };

  const visibleSizeFilters = getVisibleSizeFilters(selectedType);

  const handleSelectSize = (size: string | null) => {
    setSelectedSize((prev) => (prev === size ? null : size));
    resetScrollAndPage();
  };

  const handleClearFilters = () => {
    setSearchText('');
    setSelectedType('Todos');
    setSelectedSize(null);
    resetScrollAndPage();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Image
          source={require('../../assets/abyssLogo.png')}
          style={styles.brandLogo}
          resizeMode="contain"
          accessibilityLabel="ABYSS"
        />
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.wishlistButton}
            onPress={() => router.push('/wishlist' as any)}
            activeOpacity={0.8}
            accessibilityLabel="Lista de deseados"
          >
            <MaterialCommunityIcons
              name={wishlistCount > 0 ? 'cards-heart' : 'cards-heart-outline'}
              size={19}
              color={wishlistCount > 0 ? '#ef4444' : '#fff'}
            />
            <View style={styles.wishlistBadge}>
              <Text style={styles.wishlistBadgeText}>{wishlistCount}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => router.push('/cart')}
            activeOpacity={0.8}
          >
            <Feather name="shopping-bag" size={18} color="#000" />
            <View style={styles.cartBadge}>
              <Text style={styles.cartText}>{totalCount}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color="#666" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por marca, prenda..."
          placeholderTextColor="#666"
          value={searchText}
          onChangeText={handleSearchChange}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => handleSearchChange('')}>
            <Ionicons name="close-circle" size={18} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filtersSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          <Text style={styles.filterGroupLabel}>Tipo:</Text>
          {TYPE_FILTERS.map((type) => (
            <FilterChip
              key={type}
              label={type}
              active={selectedType === type}
              onPress={() => handleSelectType(type)}
            />
          ))}
        </ScrollView>

        <View style={styles.sizeFilterRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.sizeFilterScroll}
            contentContainerStyle={styles.filterScrollContent}
          >
            <Text style={styles.filterGroupLabel}>Talla:</Text>
            <FilterChip
              label="Todas"
              active={selectedSize === null}
              onPress={() => handleSelectSize(null)}
              compact
            />
            {visibleSizeFilters.map((size) => (
              <FilterChip
                key={size}
                label={size}
                active={selectedSize === size}
                onPress={() => handleSelectSize(size)}
                compact
              />
            ))}
          </ScrollView>

          {hasActiveFilters && (
            <TouchableOpacity
              style={styles.clearFiltersBtn}
              onPress={handleClearFilters}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh-outline" size={13} color="#ef4444" />
              <Text style={styles.clearFiltersText}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Colección Collaborations</Text>
        {filteredProducts.length > 0 && (
          <Text style={styles.productCountBadge}>
            {filteredProducts.length} {filteredProducts.length === 1 ? 'prenda' : 'prendas'}
          </Text>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        style={styles.flatList}
        data={paginatedProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.listContainer,
          paginatedProducts.length === 0 && styles.listContainerEmpty,
        ]}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            imageSource={localImages[item.imageKey]}
            onAddToCart={handleAddToCart}
            onPress={(prod: Product) => router.push(`/product/${prod.id}` as any)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={40} color="#444" style={{ marginBottom: 10 }} />
            <Text style={styles.emptyTitle}>Sin resultados</Text>
            <Text style={styles.emptySubtitle}>
              No hemos encontrado prendas que coincidan con los filtros seleccionados
            </Text>
            {hasActiveFilters && (
              <TouchableOpacity
                style={styles.emptyResetBtn}
                onPress={handleClearFilters}
                activeOpacity={0.8}
              >
                <Text style={styles.emptyResetText}>Limpiar filtros</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {addedMessage && (
        <Animated.View style={[styles.addedMessageBar, { opacity: fadeAnim }]}>
          <Ionicons name="checkmark-circle" size={18} color="#052e16" style={{ marginRight: 8 }} />
          <Text style={styles.addedMessageText}>
            Producto añadido al carrito correctamente
          </Text>
        </Animated.View>
      )}

      {filteredProducts.length > 0 && (
        <View style={styles.paginationBar}>
          <PaginationArrowButton
            direction="left"
            disabled={activePage <= 1}
            onPress={() => handlePageChange(activePage - 1)}
            accessibilityLabel="Página anterior"
          />

          <View style={styles.pageIndicatorContainer}>
            <Text style={styles.pageIndicatorText}>
              Página <Text style={styles.pageNumber}>{activePage}</Text> de{' '}
              <Text style={styles.pageTotal}>{totalPages}</Text>
            </Text>
          </View>

          <PaginationArrowButton
            direction="right"
            disabled={activePage >= totalPages}
            onPress={() => handlePageChange(activePage + 1)}
            accessibilityLabel="Página siguiente"
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  flatList: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  brandLogo: {
    width: 95,
    height: 52,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wishlistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  wishlistBadge: {
    backgroundColor: '#2a2a2a',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  wishlistBadgeText: {
    fontFamily: 'Montserrat_700Bold',
    color: '#fff',
    fontSize: 12,
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  cartBadge: {
    backgroundColor: '#000',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  cartText: { fontFamily: 'Montserrat_700Bold', color: '#fff', fontSize: 12 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Montserrat_400Regular',
  },
  filtersSection: {
    marginTop: 10,
    gap: 8,
  },
  filterScrollContent: {
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 6,
  },
  sizeFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 12,
  },
  sizeFilterScroll: {
    flex: 1,
  },
  filterGroupLabel: {
    fontSize: 11,
    fontFamily: 'Montserrat_600SemiBold',
    color: '#888',
    marginRight: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#1b1b1b',
    borderWidth: 1,
    borderColor: '#303030',
    ...(Platform.OS === 'web'
      ? ({
          cursor: 'pointer',
          transition: 'background-color 0.18s ease, border-color 0.18s ease, transform 0.18s ease',
        } as any)
      : {}),
  },
  filterChipCompact: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  filterChipHovered: {
    borderColor: 'rgba(235, 45, 45, 0.65)',
    backgroundColor: '#221212',
  },
  filterChipActive: {
    backgroundColor: '#fff',
    borderColor: '#fff',
  },
  filterChipPressed: {
    transform: [{ scale: 0.96 }],
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: 'Montserrat_500Medium',
    color: '#ccc',
  },
  filterChipTextActive: {
    color: '#000',
    fontFamily: 'Montserrat_700Bold',
  },
  clearFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    marginLeft: 6,
    ...(Platform.OS === 'web'
      ? ({
          cursor: 'pointer',
        } as any)
      : {}),
  },
  clearFiltersText: {
    fontSize: 11,
    fontFamily: 'Montserrat_600SemiBold',
    color: '#ef4444',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 14,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Montserrat_700Bold',
    color: '#fff',
  },
  productCountBadge: {
    fontSize: 12,
    fontFamily: 'Montserrat_500Medium',
    color: '#888',
  },
  listContainer: {
    paddingHorizontal: 6,
    paddingBottom: 16,
  },
  listContainerEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 15,
    color: '#fff',
    fontFamily: 'Montserrat_700Bold',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#777',
    fontFamily: 'Montserrat_400Regular',
    textAlign: 'center',
  },
  emptyResetBtn: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#fff',
  },
  emptyResetText: {
    fontSize: 12,
    color: '#000',
    fontFamily: 'Montserrat_700Bold',
  },
  paginationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0c0c0c',
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  addedMessageBar: {
    backgroundColor: '#4ade80',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#22c55e',
  },
  addedMessageText: {
    fontFamily: 'Montserrat_700Bold',
    color: '#052e16',
    fontSize: 13,
    letterSpacing: 0.2,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1c1c1c',
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? ({
          transition: 'transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease, background-color 0.22s ease',
          cursor: 'pointer',
        } as any)
      : {}),
  },
  arrowButtonHovered: {
    transform: [{ scale: 1.08 }],
    borderColor: 'rgba(235, 45, 45, 0.75)',
    backgroundColor: '#241212',
    shadowColor: '#e50914',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 12,
    elevation: 8,
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 0 14px 2px rgba(235, 45, 45, 0.6), 0 0 24px 4px rgba(220, 20, 20, 0.3)',
        } as any)
      : {}),
  },
  arrowButtonPressed: {
    transform: [{ scale: 0.95 }],
    backgroundColor: '#2b1010',
    borderColor: 'rgba(235, 45, 45, 0.9)',
    shadowColor: '#e50914',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 6,
  },
  arrowButtonDisabled: {
    backgroundColor: '#131313',
    borderColor: '#202020',
    opacity: 0.35,
    ...(Platform.OS === 'web'
      ? ({
          cursor: 'not-allowed',
        } as any)
      : {}),
  },
  pageIndicatorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageIndicatorText: {
    fontSize: 13,
    color: '#888',
    fontFamily: 'Montserrat_500Medium',
  },
  pageNumber: {
    color: '#fff',
    fontFamily: 'Montserrat_700Bold',
  },
  pageTotal: {
    color: '#bbb',
    fontFamily: 'Montserrat_600SemiBold',
  },
});
