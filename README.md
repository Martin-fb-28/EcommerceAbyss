# Abyss Clothing — Tienda Online (React Native + Expo + TypeScript)

Aplicación multiplataforma de comercio electrónico de ropa y calzado (**Abyss Clothing**), desarrollada con **React Native**, **Expo (SDK 58)**, **Expo Router** y **TypeScript** para **Android**, **iOS** y **Web**.

---

## Funcionalidades principales

- **Catálogo paginado**: Muestra 4 prendas por página con controles de navegación adelante/atrás en la parte inferior e indicador de página actual.
- **Buscador y filtros**:
  - Búsqueda de productos por nombre, marca o descripción.
  - Filtros combinables por **tipo de prenda** (`Camisas`, `Camisetas`, `Sudaderas`, `Pantalones`, `Shorts`, `Abrigos`, `Zapatos/Sneakers`) y por **talla disponible** (`S`–`XL` en ropa y `39`–`45` en calzado).
- **Detalle de producto**:
  - Carrusel de imágenes con flechas, puntos indicadores y soporte táctil (*swipe*).
  - Selector de tallas con indicación visual de tallas agotadas.
  - Descripción completa, marca, categoría, precio y botón para añadir al carrito.
- **Carrito de compra**:
  - Listado de productos seleccionados y cálculo automático del precio total.
  - Botones para aumentar o disminuir unidades (con confirmación antes de eliminar si baja a `0`).
  - Eliminación individual de productos y vaciado completo del carrito, ambos con modal de confirmación.
- **Lista de deseados (Favoritos)**:
  - Permite guardar prendas desde el catálogo, moverlas al carrito o eliminarlas previa confirmación.
- **Datos e imágenes locales**:
  - Catálogo almacenado en `src/data/productos.json` e imágenes locales en `assets/`.

---

## Tecnologías utilizadas

- **React Native** (`0.88.1`) & **React** (`19.3.0`)
- **Expo** (`SDK 58`) & **Expo Router** (`~58.0.34`)
- **TypeScript** (`~6.0.3`)
- **@expo/vector-icons** (Ionicons) & **@expo-google-fonts** (`Montserrat`, `Pirata One`, `Grenze Gotisch`)
- **react-native-safe-area-context** & **react-native-screens**

---

## Requisitos previos

Antes de instalar y ejecutar el proyecto, asegúrate de tener instalado en tu equipo:

1. **Node.js (versión LTS recomendada, v20 o superior)** y **npm** (se instala automáticamente junto con Node.js):
   - Descarga oficial: [https://nodejs.org/](https://nodejs.org/)
   - Para comprobar que está instalado, ejecuta en una terminal:
     ```bash
     node -v
     npm -v
     ```
2. **Git** (para clonar el repositorio):
   - Descarga oficial: [https://git-scm.com/](https://git-scm.com/)
3. **Para probar la aplicación** (elige una opción):
   - **En móvil físico (Android o iOS)**: Instala la aplicación gratuita **Expo Go** (compatible con **Expo SDK 58**) desde Google Play Store o Apple App Store. El móvil y el ordenador deben estar conectados a la **misma red Wi-Fi**.
   - **En navegador Web**: Cualquier navegador moderno (Chrome, Edge, Firefox, Safari).
   - **En emulador**: Android Studio (Android Emulator) o Xcode en macOS (iOS Simulator).

---

## Instalación y configuración paso a paso

1. **Clonar el repositorio**
   ```bash
   git clone <https://github.com/Martin-fb-28/EcommerceAbyss.git>
   cd ecommerce_ropa
   ```

2. **Instalar las dependencias del proyecto**
   ```bash
   npm install
   ```
   > **Nota:** Si `npm` muestra un conflicto de *peer dependencies* (`ERESOLVE`), ejecuta:
   > ```bash
   > npm install --legacy-peer-deps
   > ```

---

## Cómo ejecutar la aplicación

Inicia el servidor de desarrollo de Expo desde la raíz del proyecto:

```bash
npx expo start
```

*(Si has realizado cambios previos de caché o dependencias, usa `npx expo start --clear`).*

Una vez arrancado, verás un código QR y un menú de opciones en la terminal:

- **Abrir en móvil físico (Android / iOS)**:
  - **Android**: Abre **Expo Go** y escanea el código QR de la terminal.
  - **iOS**: Abre la app **Cámara** del iPhone, apunta al código QR y pulsa el enlace para abrirlo en **Expo Go**.
  - *Si tu red Wi-Fi bloquea la conexión local, arranca el servidor en modo túnel:*
    ```bash
    npx expo start --tunnel
    ```
- **Abrir en navegador Web**:
  - Pulsa la tecla **`w`** en la terminal, o ejecuta directamente:
    ```bash
    npm run web
    ```
- **Abrir en emulador**:
  - Pulsa **`a`** para Android (con el emulador abierto) o **`i`** para iOS (en macOS).

---

## Comandos de verificación y diagnóstico

Desde la raíz del proyecto puedes comprobar que el código y las dependencias están correctos:

```bash
# Comprobar tipos de TypeScript
npx tsc --noEmit

# Comprobar reglas de estilo y código (ESLint / Expo Lint)
npx expo lint

# Diagnosticar compatibilidad de paquetes con el SDK de Expo
npx expo-doctor
```

---

## Estructura del proyecto

```text
ecommerce_ropa/
├── assets/                   # Imágenes de productos, logo e iconos de la app
├── src/
│   ├── app/                  # Pantallas y rutas (Expo Router)
│   │   ├── _layout.tsx       # Navegador principal, fuentes y proveedores de contexto
│   │   ├── index.tsx         # Catálogo principal con búsqueda, filtros y paginación
│   │   ├── cart.tsx          # Pantalla del carrito con confirmaciones
│   │   ├── wishlist.tsx      # Pantalla de lista de deseados con confirmaciones
│   │   └── product/
│   │       └── [id].tsx      # Detalle de producto, carrusel de fotos y tallas
│   ├── components/
│   │   └── ProductCard.tsx   # Tarjeta reutilizable de cada prenda
│   ├── context/
│   │   ├── CartContext.tsx   # Estado global del carrito
│   │   └── WishlistContext.tsx # Estado global de la lista de deseados
│   └── data/
│       ├── productos.json    # Base de datos local en JSON con todos los productos
│       └── imageMap.ts       # Mapa de importaciones estáticas de imágenes locales
├── app.json                  # Configuración de Expo
├── package.json              # Dependencias y scripts del proyecto
└── tsconfig.json             # Configuración de TypeScript
```
