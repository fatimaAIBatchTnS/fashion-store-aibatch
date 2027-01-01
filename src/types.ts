export type ProductCategory =
  | 'Casual Wear'
  | 'Formal Wear'
  | 'Luxury Pret'
  | 'Lawn Collection'
  | 'Festive Collection'
  | '2-Piece Suits'
  | '3-Piece Suits';

export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL';

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface ProductGalleryView {
  id: string;
  label: string;
  type: 'image' | 'fabric';
  src?: string;
  objectPosition?: string;
  scale?: number;
  fabricNote?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: ProductCategory;
  tags: ProductCategory[];
  pricePkr: number;
  originalPricePkr?: number;
  shortDescription: string;
  description: string;
  fabric: string;
  pieces: string;
  careInstructions: string;
  sizes: ProductSize[];
  colors: ProductColorOption[];
  primaryImage: string;
  objectPosition?: string;
  gallery: ProductGalleryView[];
  isNewArrival: boolean;
  isBestSeller: boolean;
  inStock: boolean;
  badgeText?: string;
  createdAt: string;
}

export interface CartItem {
  key: string; // productId::size::colorName
  productId: string;
  slug: string;
  name: string;
  category: ProductCategory;
  image: string;
  objectPosition?: string;
  pricePkr: number;
  originalPricePkr?: number;
  size: ProductSize;
  color: string;
  colorHex: string;
  quantity: number;
  pieces: string;
}

export type PaymentMethod = 'COD' | 'BANK_TRANSFER';

export interface OrderCustomer {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode?: string;
  notes?: string;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  category: ProductCategory;
  image: string;
  size: ProductSize;
  color: string;
  quantity: number;
  unitPricePkr: number;
  lineTotalPkr: number;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  mode: 'demo' | 'live';
  status: 'Demo Order Recorded' | 'Confirmed' | 'Pending Bank Verification';
  forwardedToExternalApi: boolean;
  customer: OrderCustomer;
  paymentMethod: PaymentMethod;
  bankTransferReference?: string;
  items: OrderItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
}

export interface CreateOrderPayload {
  customer: OrderCustomer;
  paymentMethod: PaymentMethod;
  bankTransferReference?: string;
  items: Array<{
    productId: string;
    size: ProductSize;
    color: string;
    quantity: number;
  }>;
}

export interface BackendStatus {
  mode: 'demo' | 'live';
  liveEndpointConfigured: boolean;
  storageLabel: string;
  whatsappNumber: string;
  freeShippingThresholdPkr: number;
  standardShippingPkr: number;
  serverTime: string;
  demoOrderCount: number;
  bankDetails: {
    bankName: string;
    accountTitle: string;
    accountNumber: string;
    iban: string;
    branch: string;
  };
}

export interface StoreLocation {
  id: string;
  city: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  isHeadOffice?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  role: string;
  purchase: string;
  quote: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: string; filter?: 'new' | 'best' | 'collections'; search?: string }
  | { page: 'collections' }
  | { page: 'product'; slug: string }
  | { page: 'checkout' }
  | { page: 'order-confirmation'; orderId: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'account' };
