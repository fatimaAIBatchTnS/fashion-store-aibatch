import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import {
  DEFAULT_BANK_DETAILS,
  FREE_SHIPPING_THRESHOLD_PKR,
  PRODUCTS,
  STANDARD_SHIPPING_PKR,
} from './src/data/catalog.ts';
import type {
  BackendStatus,
  CreateOrderPayload,
  OrderItem,
  OrderRecord,
  ProductSize,
} from './src/types.ts';
import {
  findOrderById,
  getStoreData,
  saveContactRecord,
  saveNewsletterRecord,
  saveOrderRecord,
  updateStoreLocation,
} from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const EXTERNAL_API_URL = (process.env.DATABASE_API_URL || '').trim();
const EXTERNAL_API_KEY = (process.env.DATABASE_API_KEY || '').trim();
const WHATSAPP_NUMBER = (process.env.WHATSAPP_NUMBER || '+923000000000').trim();
const IS_LIVE_MODE = EXTERNAL_API_URL.length > 0;

const VALID_SIZES: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL'];

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidPakistaniPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

function generateOrderId(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FF-${year}-${suffix}`;
}

async function forwardToExternalApi(resource: string, payload: unknown): Promise<{ ok: boolean; status?: number }> {
  if (!IS_LIVE_MODE) return { ok: false };
  const base = EXTERNAL_API_URL.replace(/\/+$/, '');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (EXTERNAL_API_KEY) {
    headers['Authorization'] = `Bearer ${EXTERNAL_API_KEY}`;
  }
  const response = await fetch(`${base}/${resource}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return { ok: response.ok, status: response.status };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Basic health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: IS_LIVE_MODE ? 'live' : 'demo' });
  });

  // Configurable backend connection status (never leaks secrets)
  app.get('/api/config/status', (_req, res) => {
    const store = getStoreData();
    const status: BackendStatus = {
      mode: IS_LIVE_MODE ? 'live' : 'demo',
      liveEndpointConfigured: IS_LIVE_MODE,
      storageLabel: IS_LIVE_MODE
        ? 'Live External Database API Configured'
        : 'Preview Demo Storage (Local Server JSON — No Live Merchant Gateway)',
      whatsappNumber: WHATSAPP_NUMBER,
      freeShippingThresholdPkr: FREE_SHIPPING_THRESHOLD_PKR,
      standardShippingPkr: STANDARD_SHIPPING_PKR,
      serverTime: new Date().toISOString(),
      demoOrderCount: store.orders.length,
      bankDetails: DEFAULT_BANK_DETAILS,
    };
    res.json(status);
  });

  // Products catalog endpoint with filtering & sorting
  app.get('/api/products', (req, res) => {
    const category = sanitizeString(req.query.category, 60);
    const search = sanitizeString(req.query.search, 100).toLowerCase();
    const size = sanitizeString(req.query.size, 8);
    const color = sanitizeString(req.query.color, 40).toLowerCase();
    const sort = sanitizeString(req.query.sort, 30);
    const filter = sanitizeString(req.query.filter, 30);
    const minPrice = Number(req.query.minPrice || 0);
    const maxPrice = Number(req.query.maxPrice || Number.MAX_SAFE_INTEGER);

    let list = [...PRODUCTS];

    if (filter === 'new') {
      list = list.filter((p) => p.isNewArrival);
    } else if (filter === 'best') {
      list = list.filter((p) => p.isBestSeller);
    }

    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category || p.tags.includes(category as typeof p.category));
    }
    if (size && VALID_SIZES.includes(size as ProductSize)) {
      list = list.filter((p) => p.sizes.includes(size as ProductSize));
    }
    if (color && color !== 'all') {
      list = list.filter((p) => p.colors.some((c) => c.name.toLowerCase().includes(color)));
    }
    if (!Number.isNaN(minPrice) && minPrice > 0) {
      list = list.filter((p) => p.pricePkr >= minPrice);
    }
    if (!Number.isNaN(maxPrice) && maxPrice < Number.MAX_SAFE_INTEGER) {
      list = list.filter((p) => p.pricePkr <= maxPrice);
    }
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.shortDescription.toLowerCase().includes(search) ||
          p.fabric.toLowerCase().includes(search) ||
          p.tags.some((t) => t.toLowerCase().includes(search))
      );
    }

    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => a.pricePkr - b.pricePkr);
        break;
      case 'price-desc':
        list.sort((a, b) => b.pricePkr - a.pricePkr);
        break;
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        break;
    }

    res.json({ products: list, total: list.length });
  });

  app.get('/api/products/:slug', (req, res) => {
    const slug = sanitizeString(req.params.slug, 120);
    const product = PRODUCTS.find((p) => p.slug === slug);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  });

  // Orders endpoints
  app.get('/api/orders', (_req, res) => {
    const store = getStoreData();
    res.json({
      mode: IS_LIVE_MODE ? 'live' : 'demo',
      orders: store.orders.slice(0, 20),
    });
  });

  app.get('/api/orders/:orderId', (req, res) => {
    const orderId = sanitizeString(req.params.orderId, 40);
    const order = findOrderById(orderId);
    if (!order) {
      res.status(404).json({
        error: `No order found with reference "${orderId}". Note that orders saved in demo mode exist only on this preview server.`,
      });
      return;
    }
    res.json({ order });
  });

  app.post('/api/orders', async (req, res) => {
    const body = (req.body || {}) as Partial<CreateOrderPayload>;
    const customerRaw = body.customer || ({} as Partial<CreateOrderPayload['customer']>);
    const customer = {
      fullName: sanitizeString(customerRaw.fullName, 100),
      phone: sanitizeString(customerRaw.phone, 24),
      email: sanitizeString(customerRaw.email, 120),
      address: sanitizeString(customerRaw.address, 260),
      city: sanitizeString(customerRaw.city, 60),
      postalCode: sanitizeString(customerRaw.postalCode, 16),
      notes: sanitizeString(customerRaw.notes, 300),
    };

    const paymentMethod = body.paymentMethod === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : 'COD';
    const bankTransferReference = sanitizeString(body.bankTransferReference, 80);

    if (customer.fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidPakistaniPhone(customer.phone)) {
      res.status(400).json({ error: 'Please enter a valid Pakistani mobile or phone number.' });
      return;
    }
    if (!isValidEmail(customer.email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (customer.address.length < 10) {
      res.status(400).json({ error: 'Please enter a complete delivery address including area and house/street number.' });
      return;
    }
    if (!customer.city) {
      res.status(400).json({ error: 'Please select a delivery city.' });
      return;
    }
    if (paymentMethod === 'BANK_TRANSFER' && bankTransferReference.length < 4) {
      res.status(400).json({ error: 'Please enter your bank transfer reference or transaction ID.' });
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    // Recompute prices strictly server-side from catalog
    const resolvedItems: OrderItem[] = [];
    for (const item of rawItems) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) {
        res.status(400).json({ error: 'One or more selected products are no longer available.' });
        return;
      }
      const size = VALID_SIZES.includes(item.size) ? item.size : 'M';
      const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const color = sanitizeString(item.color, 40) || product.colors[0].name;
      resolvedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        image: product.primaryImage,
        size,
        color,
        quantity,
        unitPricePkr: product.pricePkr,
        lineTotalPkr: product.pricePkr * quantity,
      });
    }

    const subtotalPkr = resolvedItems.reduce((sum, item) => sum + item.lineTotalPkr, 0);
    const shippingPkr = subtotalPkr >= FREE_SHIPPING_THRESHOLD_PKR ? 0 : STANDARD_SHIPPING_PKR;
    const totalPkr = subtotalPkr + shippingPkr;

    const order: OrderRecord = {
      orderId: generateOrderId(),
      createdAt: new Date().toISOString(),
      mode: IS_LIVE_MODE ? 'live' : 'demo',
      status: IS_LIVE_MODE
        ? paymentMethod === 'BANK_TRANSFER'
          ? 'Pending Bank Verification'
          : 'Confirmed'
        : 'Demo Order Recorded',
      forwardedToExternalApi: false,
      customer,
      paymentMethod,
      bankTransferReference: paymentMethod === 'BANK_TRANSFER' ? bankTransferReference : undefined,
      items: resolvedItems,
      subtotalPkr,
      shippingPkr,
      totalPkr,
    };

    if (IS_LIVE_MODE) {
      try {
        const result = await forwardToExternalApi('orders', order);
        if (!result.ok) {
          res.status(502).json({
            error: `The configured live order backend returned an error (HTTP ${result.status ?? 'unavailable'}). Your order was not confirmed.`,
          });
          return;
        }
        order.forwardedToExternalApi = true;
      } catch {
        res.status(502).json({
          error: 'Could not reach the configured live order backend. Your order was not submitted—please try again later.',
        });
        return;
      }
    }

    saveOrderRecord(order);
    res.status(201).json({ order });
  });

  // Newsletter signup
  app.post('/api/newsletter', async (req, res) => {
    const email = sanitizeString(req.body?.email, 120);
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (IS_LIVE_MODE) {
      try {
        const result = await forwardToExternalApi('newsletter', { email, subscribedAt: new Date().toISOString() });
        if (!result.ok) {
          res.status(502).json({ error: 'Could not reach the live mailing list service right now.' });
          return;
        }
      } catch {
        res.status(502).json({ error: 'Could not reach the live mailing list service right now.' });
        return;
      }
    }

    const isNew = saveNewsletterRecord({
      email,
      subscribedAt: new Date().toISOString(),
      mode: IS_LIVE_MODE ? 'live' : 'demo',
    });

    res.status(isNew ? 201 : 200).json({
      ok: true,
      mode: IS_LIVE_MODE ? 'live' : 'demo',
      alreadySubscribed: !isNew,
      message: isNew
        ? IS_LIVE_MODE
          ? 'Thank you for subscribing to Fashion&Fashion.'
          : 'Demo mode: Email recorded locally on this preview server (no live newsletter emails will be sent).'
        : 'This email is already on our list.',
    });
  });

  // Contact form
  app.post('/api/contact', async (req, res) => {
    const name = sanitizeString(req.body?.name, 100);
    const email = sanitizeString(req.body?.email, 120);
    const phone = sanitizeString(req.body?.phone, 24);
    const message = sanitizeString(req.body?.message, 1500);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please enter a short message (at least 10 characters).' });
      return;
    }

    const inquiry = {
      id: `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      email,
      phone,
      message,
      submittedAt: new Date().toISOString(),
      mode: IS_LIVE_MODE ? 'live' : 'demo' as 'demo' | 'live',
    };

    if (IS_LIVE_MODE) {
      try {
        const result = await forwardToExternalApi('contact', inquiry);
        if (!result.ok) {
          res.status(502).json({ error: 'Could not deliver your inquiry to the live backend service.' });
          return;
        }
      } catch {
        res.status(502).json({ error: 'Could not reach the live backend service.' });
        return;
      }
    }

    saveContactRecord(inquiry);
    res.status(201).json({
      ok: true,
      inquiryId: inquiry.id,
      mode: inquiry.mode,
      message: IS_LIVE_MODE
        ? 'Your message has been received by our Karachi team.'
        : 'Demo mode: Inquiry saved locally on this preview server (no email notification dispatched).',
    });
  });

  // Editable store locations
  app.get('/api/stores', (_req, res) => {
    res.json({ stores: getStoreData().stores });
  });

  app.put('/api/stores/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const updated = updateStoreLocation(id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Store location not found.' });
      return;
    }
    res.json({ store: updated, mode: IS_LIVE_MODE ? 'live' : 'demo' });
  });

  // Serve frontend: Vite middleware in development, static dist in production
  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fashion&Fashion server listening on http://localhost:${PORT} (${IS_LIVE_MODE ? 'LIVE API' : 'DEMO PREVIEW'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
