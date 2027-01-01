import fs from 'fs';
import path from 'path';
import type { OrderRecord, StoreLocation } from '../src/types.ts';
import { INITIAL_STORES } from '../src/data/catalog.ts';

export interface NewsletterRecord {
  email: string;
  subscribedAt: string;
  mode: 'demo' | 'live';
}

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  submittedAt: string;
  mode: 'demo' | 'live';
}

export interface PersistedStoreData {
  orders: OrderRecord[];
  newsletter: NewsletterRecord[];
  inquiries: ContactRecord[];
  stores: StoreLocation[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

function defaultData(): PersistedStoreData {
  return {
    orders: [],
    newsletter: [],
    inquiries: [],
    stores: INITIAL_STORES.map((s) => ({ ...s })),
  };
}

let memoryStore: PersistedStoreData = loadStore();

function loadStore(): PersistedStoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedStoreData>;
      return {
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        stores: Array.isArray(parsed.stores) && parsed.stores.length > 0
          ? parsed.stores
          : INITIAL_STORES.map((s) => ({ ...s })),
      };
    }
  } catch {
    // Fall back gracefully to in-memory seed if disk is read-only or corrupt
  }
  return defaultData();
}

function persistStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch {
    // Ignore disk persistence errors on ephemeral containers; memory remains valid for session
  }
}

export function getStoreData(): PersistedStoreData {
  return memoryStore;
}

export function saveOrderRecord(order: OrderRecord): void {
  memoryStore.orders.unshift(order);
  // Keep recent 100 orders bounded
  if (memoryStore.orders.length > 100) {
    memoryStore.orders = memoryStore.orders.slice(0, 100);
  }
  persistStore();
}

export function findOrderById(orderId: string): OrderRecord | undefined {
  const normalized = orderId.trim().toUpperCase();
  return memoryStore.orders.find((o) => o.orderId.toUpperCase() === normalized);
}

export function saveNewsletterRecord(record: NewsletterRecord): boolean {
  const normalizedEmail = record.email.trim().toLowerCase();
  const exists = memoryStore.newsletter.some((n) => n.email.toLowerCase() === normalizedEmail);
  if (exists) {
    return false;
  }
  memoryStore.newsletter.unshift({ ...record, email: normalizedEmail });
  persistStore();
  return true;
}

export function saveContactRecord(record: ContactRecord): void {
  memoryStore.inquiries.unshift(record);
  if (memoryStore.inquiries.length > 100) {
    memoryStore.inquiries = memoryStore.inquiries.slice(0, 100);
  }
  persistStore();
}

export function updateStoreLocation(id: string, patch: Partial<Pick<StoreLocation, 'address' | 'phone' | 'hours' | 'name'>>): StoreLocation | null {
  const idx = memoryStore.stores.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const current = memoryStore.stores[idx];
  const updated: StoreLocation = {
    ...current,
    name: typeof patch.name === 'string' && patch.name.trim() ? patch.name.trim().slice(0, 100) : current.name,
    address: typeof patch.address === 'string' && patch.address.trim() ? patch.address.trim().slice(0, 220) : current.address,
    phone: typeof patch.phone === 'string' && patch.phone.trim() ? patch.phone.trim().slice(0, 40) : current.phone,
    hours: typeof patch.hours === 'string' && patch.hours.trim() ? patch.hours.trim().slice(0, 80) : current.hours,
  };
  memoryStore.stores[idx] = updated;
  persistStore();
  return updated;
}
