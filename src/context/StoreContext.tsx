import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_BANK_DETAILS,
  FREE_SHIPPING_THRESHOLD_PKR,
  INITIAL_STORES,
  PRODUCTS,
  STANDARD_SHIPPING_PKR,
} from '../data/catalog.ts';
import { fetchBackendStatus, fetchStores } from '../lib/api.ts';
import type {
  AppRoute,
  BackendStatus,
  CartItem,
  OrderRecord,
  Product,
  ProductSize,
  StoreLocation,
} from '../types.ts';

const CART_STORAGE_KEY = 'fashion_and_fashion_cart_v1';
const LAST_ORDER_STORAGE_KEY = 'fashion_and_fashion_last_orders_v1';
const STORES_STORAGE_KEY = 'fashion_and_fashion_stores_v1';

interface ToastState {
  id: number;
  message: string;
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  cart: CartItem[];
  cartCount: number;
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  addToCart: (product: Product, size: ProductSize, color: string, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  backendStatus: BackendStatus;
  refreshBackendStatus: () => Promise<void>;
  localOrders: OrderRecord[];
  recordLocalOrder: (order: OrderRecord) => void;
  stores: StoreLocation[];
  saveLocalStores: (next: StoreLocation[]) => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
  products: Product[];
}

const FALLBACK_STATUS: BackendStatus = {
  mode: 'demo',
  liveEndpointConfigured: false,
  storageLabel: 'Checking backend connection…',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '+923000000000').trim(),
  freeShippingThresholdPkr: FREE_SHIPPING_THRESHOLD_PKR,
  standardShippingPkr: STANDARD_SHIPPING_PKR,
  serverTime: new Date().toISOString(),
  demoOrderCount: 0,
  bankDetails: DEFAULT_BANK_DETAILS,
};

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const clean = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

  if (clean === '/' || clean === '/home') return { page: 'home' };
  if (clean === '/new-arrivals') return { page: 'shop', filter: 'new', category: params.get('category') || undefined };
  if (clean === '/collections') return { page: 'collections' };
  if (clean === '/shop' || clean === '/women') {
    const f = params.get('filter');
    return {
      page: 'shop',
      category: params.get('category') || undefined,
      search: params.get('search') || undefined,
      filter: f === 'new' || f === 'best' ? f : undefined,
    };
  }
  if (clean.startsWith('/product/')) {
    const slug = decodeURIComponent(clean.slice('/product/'.length));
    if (slug) return { page: 'product', slug };
  }
  if (clean === '/checkout') return { page: 'checkout' };
  if (clean.startsWith('/order-confirmation/')) {
    const orderId = decodeURIComponent(clean.slice('/order-confirmation/'.length));
    if (orderId) return { page: 'order-confirmation', orderId };
  }
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/account') return { page: 'account' };
  return { page: 'home' };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'collections':
      return '#/collections';
    case 'shop': {
      if (route.filter === 'new' && !route.category && !route.search) return '#/new-arrivals';
      const q = new URLSearchParams();
      if (route.category) q.set('category', route.category);
      if (route.filter) q.set('filter', route.filter);
      if (route.search) q.set('search', route.search);
      const qs = q.toString();
      return `#/shop${qs ? `?${qs}` : ''}`;
    }
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'checkout':
      return '#/checkout';
    case 'order-confirmation':
      return `#/order-confirmation/${encodeURIComponent(route.orderId)}`;
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'account':
      return '#/account';
  }
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [isCartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>(FALLBACK_STATUS);
  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrderRecord[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [stores, setStores] = useState<StoreLocation[]>(() => {
    try {
      const saved = localStorage.getItem(STORES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoreLocation[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_STORES;
  });
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const refreshBackendStatus = useCallback(async () => {
    try {
      const status = await fetchBackendStatus();
      setBackendStatus(status);
    } catch {
      setBackendStatus((prev) => ({
        ...prev,
        mode: 'demo',
        liveEndpointConfigured: false,
        storageLabel: 'API Unavailable — Preview Mode Active',
      }));
    }
  }, []);

  useEffect(() => {
    refreshBackendStatus();
    fetchStores()
      .then((serverStores) => {
        if (Array.isArray(serverStores) && serverStores.length > 0) {
          setStores(serverStores);
          try {
            localStorage.setItem(STORES_STORAGE_KEY, JSON.stringify(serverStores));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // fallback stays as local/initial stores
      });
  }, [refreshBackendStatus]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (product: Product, size: ProductSize, color: string, quantity = 1, openDrawer = true) => {
      const key = `${product.id}::${size}::${color}`;
      const matchedColor = product.colors.find((c) => c.name === color) || product.colors[0];
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
          return next;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            image: product.primaryImage,
            objectPosition: product.objectPosition,
            pricePkr: product.pricePkr,
            originalPricePkr: product.originalPricePkr,
            size,
            color: matchedColor.name,
            colorHex: matchedColor.hex,
            quantity: Math.max(1, Math.min(20, quantity)),
            pieces: product.pieces,
          },
        ];
      });
      if (openDrawer) {
        setCartOpen(true);
      } else {
        showToast(`Added ${product.name} (${size}) to bag`);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, quantity) } : i));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const recordLocalOrder = useCallback((order: OrderRecord) => {
    setLocalOrders((prev) => {
      const next = [order, ...prev.filter((o) => o.orderId !== order.orderId)].slice(0, 20);
      try {
        localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const saveLocalStores = useCallback((next: StoreLocation[]) => {
    setStores(next);
    try {
      localStorage.setItem(STORES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const subtotalPkr = useMemo(() => cart.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0), [cart]);
  const shippingPkr = useMemo(
    () => (subtotalPkr === 0 || subtotalPkr >= FREE_SHIPPING_THRESHOLD_PKR ? 0 : STANDARD_SHIPPING_PKR),
    [subtotalPkr]
  );
  const totalPkr = subtotalPkr + shippingPkr;

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      cart,
      cartCount,
      subtotalPkr,
      shippingPkr,
      totalPkr,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      isCartOpen,
      setCartOpen,
      quickViewProduct,
      setQuickViewProduct,
      backendStatus,
      refreshBackendStatus,
      localOrders,
      recordLocalOrder,
      stores,
      saveLocalStores,
      toast,
      showToast,
      products: PRODUCTS,
    }),
    [
      route,
      navigate,
      cart,
      cartCount,
      subtotalPkr,
      shippingPkr,
      totalPkr,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      isCartOpen,
      quickViewProduct,
      backendStatus,
      refreshBackendStatus,
      localOrders,
      recordLocalOrder,
      stores,
      saveLocalStores,
      toast,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
