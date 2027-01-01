import { useState } from 'react';
import { Check, MapPin, MessageCircle, Pencil, Phone, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { submitContactForm, updateStore } from '../lib/api.ts';
import type { StoreLocation } from '../types.ts';

export function ContactPage() {
  const { backendStatus, stores, saveLocalStores, showToast } = useStore();

  // Contact form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Editable WhatsApp number (client config preview)
  const [whatsAppNumber, setWhatsAppNumber] = useState(backendStatus.whatsappNumber || '+923000000000');

  // Editable store addresses
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [draftAddress, setDraftAddress] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftHours, setDraftHours] = useState('');

  const cleanedWhatsApp = whatsAppNumber.replace(/[^0-9]/g, '');
  const whatsAppUrl = `https://wa.me/${cleanedWhatsApp}?text=${encodeURIComponent(
    'Assalam-o-Alaikum! I would like to inquire about Fashion&Fashion collections.'
  )}`;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await submitContactForm({ name, email, phone, message });
      setStatusMsg({ type: 'ok', text: `${res.message} (Ref: ${res.inquiryId})` });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const beginEditStore = (store: StoreLocation) => {
    setEditingStoreId(store.id);
    setDraftAddress(store.address);
    setDraftPhone(store.phone);
    setDraftHours(store.hours);
  };

  const saveStoreEdit = async (storeId: string) => {
    const patch = { address: draftAddress.trim(), phone: draftPhone.trim(), hours: draftHours.trim() };
    const optimistic = stores.map((s) => (s.id === storeId ? { ...s, ...patch } : s));
    saveLocalStores(optimistic);
    setEditingStoreId(null);

    try {
      const updated = await updateStore(storeId, patch);
      saveLocalStores(stores.map((s) => (s.id === storeId ? updated : s)));
      showToast('Store details updated');
    } catch {
      showToast('Updated locally (preview mode)');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#E3DBD0] pb-8">
        <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Contact &amp; Flagships</p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#141312] sm:text-5xl">
          Contact Us
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#5D564E]">
          Reach our head office in Malir, Karachi, message us on WhatsApp, or visit any of our five retail locations across Pakistan.
        </p>
      </div>

      {/* Contact Form + Direct Channels */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-serif text-2xl font-medium text-[#141312]">Send an Inquiry</h2>
          <p className="mt-1 text-xs text-[#665E56]">
            {backendStatus.mode === 'live'
              ? 'Messages are delivered to our client care team.'
              : 'Demo mode: Inquiries are stored locally on this preview server.'}
          </p>

          <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#141312]">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#141312]">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-xs font-medium text-[#141312]">
                Phone Number (Optional)
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#141312]">
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about sizing, order queries, or in-store availability…"
                className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141312] focus:border-[#141312] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer bg-[#141312] px-8 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27] disabled:opacity-60"
            >
              {submitting ? 'Sending…' : 'Send Message'}
            </button>

            {statusMsg && (
              <p
                className={`text-xs ${statusMsg.type === 'err' ? 'text-[#8F352E]' : 'text-[#443E39]'}`}
                role="status"
              >
                {statusMsg.text}
              </p>
            )}
          </form>
        </div>

        {/* Head Office & WhatsApp */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-[#E3DBD0] bg-[#F2ECE4]/55 p-6 sm:p-7">
            <p className="text-xs tracking-[0.12em] text-[#9B6B63]">Head Office</p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#141312]">
              Malir, Karachi, Pakistan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#554E47]">
              {stores[0]?.address}
            </p>
            <p className="mt-2 flex items-center gap-2 text-xs text-[#665E56]">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {stores[0]?.phone}
            </p>
            <p className="mt-1 text-xs text-[#665E56]">{stores[0]?.hours}</p>
          </div>

          <div className="border border-[#E3DBD0] bg-[#FFFFFF] p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-medium text-[#141312]">WhatsApp Client Care</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#554E47]">
              Connect with our styling team for size recommendations, fabric videos, and order assistance.
            </p>

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#141312] px-5 py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </a>

            <div className="mt-5 border-t border-[#ECE5DC] pt-4">
              <label htmlFor="wa-config" className="block text-[11px] font-medium text-[#665E56]">
                Configurable WhatsApp Number (Store Setup)
              </label>
              <input
                id="wa-config"
                type="tel"
                value={whatsAppNumber}
                onChange={(e) => setWhatsAppNumber(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-3 py-2 text-xs tabular-nums text-[#141312] focus:border-[#141312] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#665E56]">
                Set <code className="font-mono">VITE_WHATSAPP_NUMBER</code> in your environment to make this permanent.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Store Locations (Editable) */}
      <section className="mt-16 border-t border-[#E3DBD0] pt-14">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Retail Footprint</p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#141312]">
              Our Stores Across Pakistan
            </h2>
          </div>
          <p className="text-xs text-[#665E56]">
            Select &ldquo;Edit Address&rdquo; on any card to update store details.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => {
            const editing = editingStoreId === store.id;
            return (
              <div
                key={store.id}
                className="flex flex-col justify-between border border-[#E3DBD0] bg-[#FFFFFF] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] tracking-[0.08em] text-[#9B6B63]">
                        {store.city}
                        {store.isHeadOffice ? ' · Head Office' : ''}
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-medium text-[#141312]">
                        {store.name}
                      </h3>
                    </div>
                    {!editing && (
                      <button
                        type="button"
                        onClick={() => beginEditStore(store)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#665E56] hover:text-[#141312] whitespace-nowrap"
                        aria-label={`Edit address for ${store.name}`}
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        Edit
                      </button>
                    )}
                  </div>

                  {editing ? (
                    <div className="mt-4 space-y-2.5 text-xs">
                      <div>
                        <label className="block text-[#665E56]">Address</label>
                        <textarea
                          rows={2}
                          value={draftAddress}
                          onChange={(e) => setDraftAddress(e.target.value)}
                          className="mt-1 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-2.5 py-1.5 text-[#141312] focus:border-[#141312] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[#665E56]">Phone</label>
                        <input
                          type="text"
                          value={draftPhone}
                          onChange={(e) => setDraftPhone(e.target.value)}
                          className="mt-1 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-2.5 py-1.5 text-[#141312] focus:border-[#141312] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[#665E56]">Hours</label>
                        <input
                          type="text"
                          value={draftHours}
                          onChange={(e) => setDraftHours(e.target.value)}
                          className="mt-1 w-full border border-[#D8CEC2] bg-[#FAF8F5] px-2.5 py-1.5 text-[#141312] focus:border-[#141312] focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => saveStoreEdit(store.id)}
                          className="inline-flex cursor-pointer items-center gap-1 bg-[#141312] px-3 py-1.5 text-[#FAF8F5]"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingStoreId(null)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#D8CEC2] px-3 py-1.5 text-[#141312]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2 text-sm text-[#554E47]">
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-[#9B6B63]" aria-hidden="true" />
                        <span>{store.address}</span>
                      </p>
                      <p className="flex items-center gap-2 text-xs text-[#665E56] tabular-nums">
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {store.phone}
                      </p>
                      <p className="text-xs text-[#665E56]">{store.hours}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
