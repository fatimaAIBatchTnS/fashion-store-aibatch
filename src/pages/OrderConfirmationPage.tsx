import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatPkr } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { lookupOrderById } from '../lib/api.ts';
import type { OrderRecord } from '../types.ts';

interface OrderConfirmationPageProps {
  orderId: string;
}

export function OrderConfirmationPage({ orderId }: OrderConfirmationPageProps) {
  const { localOrders, navigate } = useStore();
  const [order, setOrder] = useState<OrderRecord | null>(() =>
    localOrders.find((o) => o.orderId === orderId) || null
  );
  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (order && order.orderId === orderId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    lookupOrderById(orderId)
      .then((found) => {
        setOrder(found);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Order not found.');
        setLoading(false);
      });
  }, [orderId, order]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#665E56]">
        Loading order receipt…
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-medium text-[#141312]">Order Receipt Unavailable</h1>
        <p className="mt-2 text-sm text-[#665E56]">{error || 'We could not locate this order reference.'}</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 cursor-pointer bg-[#141312] px-7 py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5]"
        >
          Return to Store
        </button>
      </div>
    );
  }

  const isDemo = order.mode === 'demo';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-10">
        <div className="flex flex-col items-center text-center">
          {isDemo ? (
            <AlertCircle className="h-10 w-10 stroke-[1.5] text-[#9B6B63]" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-10 w-10 stroke-[1.5] text-[#2F5B42]" aria-hidden="true" />
          )}

          <p className="mt-4 text-xs tracking-[0.12em] text-[#9B6B63]">
            {isDemo ? 'Preview Demo Receipt' : 'Order Received'}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
            {isDemo ? 'Demo Order Recorded' : 'Thank You for Your Order'}
          </h1>
          <p className="mt-2 text-sm text-[#665E56]">
            Order Reference:{' '}
            <span className="font-medium tabular-nums text-[#141312]">{order.orderId}</span>
          </p>
        </div>

        {/* Clear honest status box */}
        <div
          className={`mt-6 border p-4 text-xs leading-relaxed ${
            isDemo
              ? 'border-[#DFC6C0] bg-[#F5EAE7] text-[#4E2F2A]'
              : 'border-[#C8D8CE] bg-[#F2F7F4] text-[#224130]'
          }`}
        >
          {isDemo ? (
            <p>
              <strong>Important Notice (Demo Mode):</strong> This order was saved only to the preview server for demonstration and testing because no live external database or payment processor is connected. No payment has been processed and no shipment will be dispatched.
            </p>
          ) : (
            <p>
              Your order has been forwarded to our live order backend. Status:{' '}
              <strong>{order.status}</strong>.
            </p>
          )}
        </div>

        {/* Order meta */}
        <div className="mt-7 grid grid-cols-1 gap-6 border-y border-[#E3DBD0] py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#665E56]">Customer &amp; Shipping</p>
            <p className="mt-2 font-medium text-[#141312]">{order.customer.fullName}</p>
            <p className="text-[#554E47]">{order.customer.address}</p>
            <p className="text-[#554E47]">
              {order.customer.city}
              {order.customer.postalCode ? `, ${order.customer.postalCode}` : ''}
            </p>
            <p className="mt-1 text-xs text-[#665E56]">
              {order.customer.phone} · {order.customer.email}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#665E56]">Payment &amp; Date</p>
            <p className="mt-2 font-medium text-[#141312]">
              {order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Bank Transfer'}
            </p>
            {order.bankTransferReference && (
              <p className="mt-0.5 text-xs text-[#554E47] tabular-nums">
                Ref: {order.bankTransferReference}
              </p>
            )}
            <p className="mt-1 text-xs text-[#665E56] tabular-nums">
              {new Date(order.createdAt).toLocaleString('en-PK')}
            </p>
          </div>
        </div>

        {/* Items */}
        <ul className="divide-y divide-[#ECE5DC] py-4">
          {order.items.map((item, idx) => (
            <li key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-medium text-[#141312]">{item.name}</p>
                <p className="text-xs text-[#665E56]">
                  Size {item.size} · {item.color} · Qty {item.quantity}
                </p>
              </div>
              <span className="font-medium tabular-nums text-[#141312]">
                {formatPkr(item.lineTotalPkr)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-[#E3DBD0] pt-4 text-sm">
          <div className="flex justify-between text-[#665E56]">
            <span>Subtotal</span>
            <span className="tabular-nums text-[#141312]">{formatPkr(order.subtotalPkr)}</span>
          </div>
          <div className="flex justify-between text-[#665E56]">
            <span>Shipping</span>
            <span className="tabular-nums text-[#141312]">
              {order.shippingPkr === 0 ? 'Free' : formatPkr(order.shippingPkr)}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#E3DBD0] pt-3 text-base font-medium text-[#141312]">
            <span>Total</span>
            <span className="tabular-nums">{formatPkr(order.totalPkr)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="cursor-pointer bg-[#141312] px-7 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] hover:bg-[#2E2A27]"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'account' })}
            className="cursor-pointer border border-[#D8CEC2] px-6 py-3 text-xs font-medium text-[#141312] hover:border-[#141312]"
          >
            View Order History
          </button>
        </div>
      </div>
    </div>
  );
}
