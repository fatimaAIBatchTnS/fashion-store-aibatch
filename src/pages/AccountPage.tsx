import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { formatPkr } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { fetchRecentOrders, lookupOrderById } from '../lib/api.ts';
import type { OrderRecord } from '../types.ts';

export function AccountPage() {
  const { backendStatus, localOrders, navigate } = useStore();
  const [lookupId, setLookupId] = useState('');
  const [lookupResult, setLookupResult] = useState<OrderRecord | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const [serverOrders, setServerOrders] = useState<OrderRecord[]>(localOrders);

  useEffect(() => {
    fetchRecentOrders()
      .then((res) => {
        if (Array.isArray(res.orders) && res.orders.length > 0) {
          setServerOrders(res.orders);
        }
      })
      .catch(() => {
        // keep local orders
      });
  }, []);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = lookupId.trim();
    if (!id) return;
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const order = await lookupOrderById(id);
      setLookupResult(order);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#E3DBD0] pb-8">
        <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Client Portal</p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#141312] sm:text-5xl">
          Orders &amp; Store Integration
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5D564E]">
          Track an order using your Fashion&amp;Fashion reference number, view recent preview orders, and inspect the backend connection mode.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Track Order */}
        <section className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-serif text-2xl font-medium text-[#141312]">Track an Order</h2>
          <form onSubmit={handleLookup} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#665E56]" aria-hidden="true" />
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Enter Order ID (e.g. FF-2026-A1B2C3)"
                className="w-full border border-[#D8CEC2] bg-[#FAF8F5] py-2.5 pr-3 pl-9 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={lookupLoading}
              className="cursor-pointer bg-[#141312] px-6 py-2.5 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] hover:bg-[#2E2A27] disabled:opacity-60 whitespace-nowrap"
            >
              {lookupLoading ? 'Checking…' : 'Track Order'}
            </button>
          </form>

          {lookupError && <p className="mt-3 text-xs text-[#8F352E]">{lookupError}</p>}

          {lookupResult && (
            <div className="mt-5 border border-[#E3DBD0] bg-[#FAF8F5] p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium tabular-nums text-[#141312]">{lookupResult.orderId}</p>
                <span className="text-xs text-[#9B6B63]">
                  {lookupResult.mode === 'demo' ? 'Demo Order Recorded' : lookupResult.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#665E56]">
                {lookupResult.customer.fullName} · {lookupResult.customer.city} ·{' '}
                {formatPkr(lookupResult.totalPkr)}
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'order-confirmation', orderId: lookupResult.orderId })}
                className="mt-3 cursor-pointer text-xs font-medium text-[#141312] underline underline-offset-4"
              >
                Open Full Receipt
              </button>
            </div>
          )}

          {/* Recent Orders List */}
          <div className="mt-10 border-t border-[#E3DBD0] pt-6">
            <h3 className="font-serif text-xl font-medium text-[#141312]">Recent Orders</h3>
            {serverOrders.length === 0 ? (
              <p className="mt-2 text-sm text-[#665E56]">
                No orders recorded yet. Place a test order from checkout to see it listed here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#ECE5DC]">
                {serverOrders.map((o) => (
                  <li key={o.orderId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'order-confirmation', orderId: o.orderId })}
                        className="cursor-pointer font-medium tabular-nums text-[#141312] hover:underline"
                      >
                        {o.orderId}
                      </button>
                      <p className="text-xs text-[#665E56]">
                        {o.customer.fullName} · {o.customer.city} ·{' '}
                        {o.paymentMethod === 'COD' ? 'COD' : 'Bank Transfer'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium tabular-nums text-[#141312]">{formatPkr(o.totalPkr)}</p>
                      <p className="text-[11px] text-[#9B6B63]">
                        {o.mode === 'demo' ? 'Demo Mode' : o.status}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Backend Configuration Overview */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="border border-[#E3DBD0] bg-[#F2ECE4]/55 p-6 sm:p-7">
            <p className="text-xs tracking-[0.12em] text-[#9B6B63]">Store Backend Mode</p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#141312]">
              {backendStatus.mode === 'live' ? 'Live Database API Connected' : 'Demo Preview Mode'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#554E47]">
              {backendStatus.storageLabel}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-[#DFD6CB] pt-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#665E56]">REST Endpoints</dt>
                <dd className="font-mono text-[#141312]">/api/products, /api/orders</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#665E56]">Cart Persistence</dt>
                <dd className="text-[#141312]">Browser localStorage</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#665E56]">External Webhook</dt>
                <dd className="text-[#141312]">
                  {backendStatus.liveEndpointConfigured ? 'Configured' : 'Not configured'}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-[11px] leading-relaxed text-[#665E56]">
              To connect a production order database, set <code className="font-mono">DATABASE_API_URL</code> and optionally <code className="font-mono">DATABASE_API_KEY</code> on the server. When unset, the storefront operates transparently in demo mode without claiming live payments or dispatch.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
