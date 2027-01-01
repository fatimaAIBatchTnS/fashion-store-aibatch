import type {
  BackendStatus,
  CreateOrderPayload,
  OrderRecord,
  Product,
  StoreLocation,
} from '../types.ts';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function url(path: string): string {
  return `${API_BASE}${path}`;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function fetchBackendStatus(): Promise<BackendStatus> {
  const res = await fetch(url('/api/config/status'));
  return parseJson<BackendStatus>(res);
}

export async function fetchProducts(params: {
  category?: string;
  search?: string;
  size?: string;
  color?: string;
  sort?: string;
  filter?: string;
  minPrice?: number;
  maxPrice?: number;
} = {}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.size && params.size !== 'All') query.set('size', params.size);
  if (params.color && params.color !== 'All') query.set('color', params.color);
  if (params.sort) query.set('sort', params.sort);
  if (params.filter) query.set('filter', params.filter);
  if (typeof params.minPrice === 'number' && params.minPrice > 0) query.set('minPrice', String(params.minPrice));
  if (typeof params.maxPrice === 'number' && params.maxPrice > 0) query.set('maxPrice', String(params.maxPrice));

  const qs = query.toString();
  const res = await fetch(url(`/api/products${qs ? `?${qs}` : ''}`));
  const data = await parseJson<{ products: Product[] }>(res);
  return data.products;
}

export async function fetchProductBySlug(slug: string): Promise<Product> {
  const res = await fetch(url(`/api/products/${encodeURIComponent(slug)}`));
  const data = await parseJson<{ product: Product }>(res);
  return data.product;
}

export async function submitOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
  const res = await fetch(url('/api/orders'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ order: OrderRecord }>(res);
  return data.order;
}

export async function fetchRecentOrders(): Promise<{ mode: 'demo' | 'live'; orders: OrderRecord[] }> {
  const res = await fetch(url('/api/orders'));
  return parseJson<{ mode: 'demo' | 'live'; orders: OrderRecord[] }>(res);
}

export async function lookupOrderById(orderId: string): Promise<OrderRecord> {
  const res = await fetch(url(`/api/orders/${encodeURIComponent(orderId.trim())}`));
  const data = await parseJson<{ order: OrderRecord }>(res);
  return data.order;
}

export async function subscribeNewsletter(email: string): Promise<{
  ok: boolean;
  mode: 'demo' | 'live';
  alreadySubscribed: boolean;
  message: string;
}> {
  const res = await fetch(url('/api/newsletter'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return parseJson(res);
}

export async function submitContactForm(payload: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<{ ok: boolean; inquiryId: string; mode: 'demo' | 'live'; message: string }> {
  const res = await fetch(url('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchStores(): Promise<StoreLocation[]> {
  const res = await fetch(url('/api/stores'));
  const data = await parseJson<{ stores: StoreLocation[] }>(res);
  return data.stores;
}

export async function updateStore(
  id: string,
  patch: Partial<Pick<StoreLocation, 'address' | 'phone' | 'hours' | 'name'>>
): Promise<StoreLocation> {
  const res = await fetch(url(`/api/stores/${encodeURIComponent(id)}`), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ store: StoreLocation }>(res);
  return data.store;
}
