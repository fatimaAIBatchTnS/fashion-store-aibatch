import { useStore } from '../context/StoreContext.tsx';

export function Footer() {
  const { navigate, backendStatus } = useStore();

  return (
    <footer className="border-t border-[#E3DBD0] bg-[#141312] text-[#EDE7DF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand column */}
          <div>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="cursor-pointer font-serif text-2xl font-medium tracking-tight text-[#FAF8F5]"
            >
              Fashion&amp;Fashion
            </button>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#B8AFA5]">
              Contemporary and traditional Pakistani women&apos;s clothing. Established in 2016 in Karachi with over five retail stores across Pakistan.
            </p>
            <p className="mt-4 text-xs text-[#9E948A]">
              Head Office · Malir, Karachi, Pakistan
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-sans text-xs font-medium tracking-[0.08em] text-[#FAF8F5]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8AFA5]">
              {[
                { label: 'New Arrivals', route: { page: 'shop' as const, filter: 'new' as const } },
                { label: 'Luxury Pret', route: { page: 'shop' as const, category: 'Luxury Pret' } },
                { label: 'Lawn Collection', route: { page: 'shop' as const, category: 'Lawn Collection' } },
                { label: 'Festive Collection', route: { page: 'shop' as const, category: 'Festive Collection' } },
                { label: 'Casual 2-Piece Suits', route: { page: 'shop' as const, category: '2-Piece Suits' } },
                { label: 'Formal 3-Piece Suits', route: { page: 'shop' as const, category: '3-Piece Suits' } },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => navigate(link.route)}
                    className="cursor-pointer transition-colors hover:text-[#FAF8F5]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand & Help */}
          <div>
            <h3 className="font-sans text-xs font-medium tracking-[0.08em] text-[#FAF8F5]">
              Client Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8AFA5]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="cursor-pointer transition-colors hover:text-[#FAF8F5]"
                >
                  About Fashion&amp;Fashion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact' })}
                  className="cursor-pointer transition-colors hover:text-[#FAF8F5]"
                >
                  Store Locations &amp; Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'account' })}
                  className="cursor-pointer transition-colors hover:text-[#FAF8F5]"
                >
                  Track an Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'checkout' })}
                  className="cursor-pointer transition-colors hover:text-[#FAF8F5]"
                >
                  COD &amp; Bank Transfer Guide
                </button>
              </li>
            </ul>
          </div>

          {/* Shipping & Payments */}
          <div>
            <h3 className="font-sans text-xs font-medium tracking-[0.08em] text-[#FAF8F5]">
              Delivery &amp; Payments
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8AFA5]">
              <li>Nationwide Pakistan Delivery (3–5 working days)</li>
              <li>Complimentary shipping above PKR 7,500</li>
              <li>Cash on Delivery (COD) &amp; Bank Transfer</li>
              <li>14-Day Easy Size Exchange Policy</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#2E2A27] pt-6 text-xs text-[#9E948A] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Fashion&amp;Fashion. All rights reserved. Prices in Pakistani Rupees (PKR).</p>
          <p>
            {backendStatus.mode === 'live'
              ? 'Live storefront API connected'
              : 'Preview storefront · Demo order mode'}
          </p>
        </div>
      </div>
    </footer>
  );
}
