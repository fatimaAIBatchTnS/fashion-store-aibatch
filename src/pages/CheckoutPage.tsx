import { useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Copy } from 'lucide-react';
import { formatPkr, PAKISTAN_CITIES } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { submitOrder } from '../lib/api.ts';
import type { PaymentMethod } from '../types.ts';
import { SafeImage } from '../components/SafeImage.tsx';

export function CheckoutPage() {
  const {
    cart,
    subtotalPkr,
    shippingPkr,
    totalPkr,
    backendStatus,
    navigate,
    clearCart,
    recordLocalOrder,
    refreshBackendStatus,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Karachi');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [bankTransferReference, setBankTransferReference] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      showToast(`${label} copied`);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      showToast(`Copy manually: ${value}`);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-medium text-[#141312]">Your Shopping Bag is Empty</h1>
        <p className="mt-2 text-sm text-[#665E56]">
          Add a piece from our collection before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 cursor-pointer bg-[#141312] px-7 py-3.5 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] hover:bg-[#2E2A27]"
        >
          Explore Collection
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const phoneDigits = phone.replace(/[^0-9]/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setError('Please enter a valid Pakistani phone number (e.g., 0300-1234567).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (address.trim().length < 10) {
      setError('Please enter your complete delivery address (house/flat, street, and area).');
      return;
    }
    if (!city) {
      setError('Please select a delivery city.');
      return;
    }
    if (paymentMethod === 'BANK_TRANSFER' && bankTransferReference.trim().length < 4) {
      setError('Please enter your bank transfer reference or transaction ID.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitOrder({
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          city,
          postalCode: postalCode.trim(),
          notes: notes.trim(),
        },
        paymentMethod,
        bankTransferReference: paymentMethod === 'BANK_TRANSFER' ? bankTransferReference.trim() : undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
      });
      recordLocalOrder(order);
      clearCart();
      refreshBackendStatus();
      navigate({ page: 'order-confirmation', orderId: order.orderId });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit order. Please ensure the backend server is reachable.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const bank = backendStatus.bankDetails;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <button
        type="button"
        onClick={() => navigate({ page: 'shop' })}
        className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#665E56] hover:text-[#141312]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Continue Shopping
      </button>

      <h1 className="font-serif text-3xl font-medium text-[#141312] sm:text-4xl">Checkout</h1>

      {/* Honest Demo vs Live Backend Disclosure */}
      <div
        className={`mt-5 flex items-start gap-3 border p-4 text-xs leading-relaxed ${
          backendStatus.mode === 'live'
            ? 'border-[#C8D8CE] bg-[#F2F7F4] text-[#224130]'
            : 'border-[#DFC6C0] bg-[#F5EAE7] text-[#4E2F2A]'
        }`}
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          {backendStatus.mode === 'live' ? (
            <p>
              <strong>Live Order Endpoint Connected:</strong> Orders placed here are transmitted to your configured external backend API.
            </p>
          ) : (
            <p>
              <strong>Demo Storefront Mode:</strong> No live external merchant database or payment gateway is currently connected. Submitting this form records a <em>demo preview order</em> on the local server and generates a reference ID for testing—no real payment is collected and no parcel will be dispatched.
            </p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Customer & Payment Form */}
        <div className="space-y-8 lg:col-span-7">
          {/* Contact & Shipping */}
          <section className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-[#141312]">
              Delivery Details
            </h2>
            <p className="mt-1 text-xs text-[#665E56]">
              Nationwide courier delivery across Pakistan (3–5 working days).
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="block text-xs font-medium text-[#141312]">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sana Farooq"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-medium text-[#141312]">
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-medium text-[#141312]">
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="address" className="block text-xs font-medium text-[#141312]">
                  Complete Delivery Address *
                </label>
                <textarea
                  id="address"
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Apartment number, street, sector or block, nearest landmark"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="city" className="block text-xs font-medium text-[#141312]">
                  City *
                </label>
                <select
                  id="city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="postalCode" className="block text-xs font-medium text-[#141312]">
                  Postal Code (Optional)
                </label>
                <input
                  id="postalCode"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="75080"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="notes" className="block text-xs font-medium text-[#141312]">
                  Delivery Notes (Optional)
                </label>
                <input
                  id="notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window or tailoring request"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-[#141312]">Payment Method</h2>
            <p className="mt-1 text-xs text-[#665E56]">
              Choose your preferred Pakistani payment method.
            </p>

            <div className="mt-5 space-y-3">
              {/* COD Option */}
              <label
                className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-[#141312] bg-[#FAF8F5]'
                    : 'border-[#E3DBD0] hover:border-[#C5BAAF]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-[#141312]"
                />
                <div>
                  <p className="text-sm font-medium text-[#141312]">Cash on Delivery (COD)</p>
                  <p className="mt-0.5 text-xs text-[#665E56]">
                    Pay {formatPkr(totalPkr)} in cash to the courier upon receiving your parcel at your doorstep.
                  </p>
                </div>
              </label>

              {/* Bank Transfer Option */}
              <label
                className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                  paymentMethod === 'BANK_TRANSFER'
                    ? 'border-[#141312] bg-[#FAF8F5]'
                    : 'border-[#E3DBD0] hover:border-[#C5BAAF]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'BANK_TRANSFER'}
                  onChange={() => setPaymentMethod('BANK_TRANSFER')}
                  className="mt-1 accent-[#141312]"
                />
                <div className="w-full">
                  <p className="text-sm font-medium text-[#141312]">Direct Bank Transfer</p>
                  <p className="mt-0.5 text-xs text-[#665E56]">
                    Transfer the exact amount to our bank account and submit the transaction reference below.
                  </p>
                </div>
              </label>
            </div>

            {paymentMethod === 'BANK_TRANSFER' && (
              <div className="mt-5 space-y-4 border border-[#E3DBD0] bg-[#FAF8F5] p-5">
                <p className="text-xs font-medium tracking-[0.06em] text-[#9B6B63]">
                  Bank Transfer Instructions
                </p>

                <dl className="space-y-2.5 text-xs text-[#2F2A26]">
                  <div className="flex items-center justify-between gap-3 border-b border-[#EAE3DA] pb-2">
                    <dt className="text-[#665E56]">Bank</dt>
                    <dd className="text-right font-medium">{bank.bankName}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-[#EAE3DA] pb-2">
                    <dt className="text-[#665E56]">Account Title</dt>
                    <dd className="text-right font-medium">{bank.accountTitle}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-[#EAE3DA] pb-2">
                    <dt className="text-[#665E56]">Account No.</dt>
                    <dd className="flex items-center gap-2 font-medium tabular-nums">
                      {bank.accountNumber}
                      <button
                        type="button"
                        onClick={() => handleCopy('Account Number', bank.accountNumber)}
                        className="cursor-pointer p-1 text-[#665E56] hover:text-[#141312]"
                        aria-label="Copy account number"
                      >
                        {copiedField === 'Account Number' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-[#EAE3DA] pb-2">
                    <dt className="text-[#665E56]">IBAN</dt>
                    <dd className="flex items-center gap-2 font-medium tabular-nums">
                      {bank.iban}
                      <button
                        type="button"
                        onClick={() => handleCopy('IBAN', bank.iban)}
                        className="cursor-pointer p-1 text-[#665E56] hover:text-[#141312]"
                        aria-label="Copy IBAN"
                      >
                        {copiedField === 'IBAN' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#665E56]">Branch</dt>
                    <dd className="text-right font-medium">{bank.branch}</dd>
                  </div>
                </dl>

                <div className="pt-2">
                  <label htmlFor="bankRef" className="block text-xs font-medium text-[#141312]">
                    Payment Reference / Transaction ID *
                  </label>
                  <input
                    id="bankRef"
                    type="text"
                    required={paymentMethod === 'BANK_TRANSFER'}
                    value={bankTransferReference}
                    onChange={(e) => setBankTransferReference(e.target.value)}
                    placeholder="e.g. TXN-88492019 (or DEMO-TEST for preview)"
                    className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-[#665E56]">
                    Do not send real funds to the placeholder demo account shown above.
                  </p>
                </div>
              </div>
            )}
          </section>

          {error && (
            <div className="border border-[#B65B53] bg-[#FBEEEC] px-4 py-3 text-sm text-[#7A2720]" role="alert">
              {error}
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-8 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl font-medium text-[#141312]">Order Summary</h2>

            <ul className="mt-5 divide-y divide-[#ECE5DC]">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-3.5 py-3.5 first:pt-0">
                  <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#F2ECE4]">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      objectPosition={item.objectPosition || '50% 18%'}
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="text-sm font-medium text-[#141312]">{item.name}</p>
                    <p className="text-xs text-[#665E56]">
                      Size {item.size}
                      <span className="mx-1" aria-hidden="true">·</span>
                      {item.color}
                      <span className="mx-1" aria-hidden="true">·</span>
                      Qty {item.quantity}
                    </p>
                    <p className="mt-auto text-sm font-medium tabular-nums text-[#141312]">
                      {formatPkr(item.pricePkr * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 border-t border-[#E3DBD0] pt-5 text-sm">
              <div className="flex justify-between text-[#665E56]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#141312]">{formatPkr(subtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#665E56]">
                <span>Shipping</span>
                <span className="tabular-nums text-[#141312]">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E3DBD0] pt-3 text-base font-medium text-[#141312]">
                <span>Total (PKR)</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full cursor-pointer bg-[#141312] py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27] disabled:opacity-60"
            >
              {submitting
                ? 'Submitting Order…'
                : backendStatus.mode === 'live'
                  ? `Place Order — ${formatPkr(totalPkr)}`
                  : `Submit Demo Order — ${formatPkr(totalPkr)}`}
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-[#665E56]">
              Prices and shipping totals are recalculated and verified on the server upon submission.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
