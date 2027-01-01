import { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type { AppRoute } from '../types.ts';

interface NavLinkItem {
  label: string;
  target: AppRoute;
  isActive: (route: AppRoute) => boolean;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', target: { page: 'home' }, isActive: (r) => r.page === 'home' },
  {
    label: 'New Arrivals',
    target: { page: 'shop', filter: 'new' },
    isActive: (r) => r.page === 'shop' && r.filter === 'new',
  },
  {
    label: 'Women',
    target: { page: 'shop' },
    isActive: (r) => r.page === 'shop' && !r.filter,
  },
  {
    label: 'Collections',
    target: { page: 'collections' },
    isActive: (r) => r.page === 'collections',
  },
  { label: 'About Us', target: { page: 'about' }, isActive: (r) => r.page === 'about' },
  { label: 'Contact', target: { page: 'contact' }, isActive: (r) => r.page === 'contact' },
];

export function Navbar() {
  const { route, navigate, cartCount, setCartOpen } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate({ page: 'shop', search: q || undefined });
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {showAnnouncement && (
        <div className="relative flex h-8 items-center justify-center bg-[#141312] px-9 text-center text-[11px] tracking-[0.04em] text-[#FAF8F5]">
          <span className="truncate">
            Complimentary nationwide delivery on orders above PKR 7,500
            <span className="mx-2 hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">Cash on Delivery across Pakistan</span>
          </span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            className="absolute right-2.5 cursor-pointer p-1 text-[#FAF8F5]/75 transition-colors hover:text-[#FAF8F5]"
            aria-label="Dismiss announcement"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="border-b border-[#E3DBD0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Left: mobile menu trigger + Brand logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="cursor-pointer p-1.5 text-[#141312] lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate({ page: 'home' });
              }}
              className="cursor-pointer font-serif text-[23px] font-semibold tracking-[-0.01em] text-[#141312] whitespace-nowrap shrink-0 sm:text-[26px]"
            >
              Fashion&amp;Fashion
            </button>
          </div>

          {/* Center: Desktop navigation */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((item) => {
              const active = item.isActive(route);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`cursor-pointer border-b pb-0.5 text-[13px] tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#141312] font-medium text-[#141312]'
                      : 'border-transparent text-[#554E47] hover:border-[#9B6B63] hover:text-[#141312]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Account, Shopping Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#141312] transition-colors hover:text-[#9B6B63]"
              aria-label="Search catalog"
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate({ page: 'account' });
              }}
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#141312] transition-colors hover:text-[#9B6B63]"
              aria-label="Account and Order Tracking"
            >
              <User className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex h-10 cursor-pointer items-center gap-1.5 px-2 text-[#141312] transition-colors hover:text-[#9B6B63] whitespace-nowrap shrink-0"
              aria-label={`Shopping bag with ${cartCount} items`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <span className="text-xs font-medium tabular-nums">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Slide-down Search bar */}
        {searchOpen && (
          <div className="border-t border-[#E3DBD0] bg-[#FAF8F5]">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3.5 sm:px-6"
            >
              <Search className="h-4 w-4 shrink-0 text-[#665E56]" aria-hidden="true" />
              <input
                type="search"
                autoFocus
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search luxury pret, lawn, festive, black, blush, 2-piece…"
                className="w-full bg-transparent text-sm text-[#141312] placeholder:text-[#8A8178] focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer bg-[#141312] px-5 py-2 text-xs font-medium tracking-[0.04em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27] whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            className="border-t border-[#E3DBD0] bg-[#FAF8F5] px-5 py-4 lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col divide-y divide-[#ECE5DC]">
              {NAV_LINKS.map((item) => {
                const active = item.isActive(route);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(item.target);
                    }}
                    className={`cursor-pointer py-3.5 text-left text-sm transition-colors ${
                      active ? 'font-medium text-[#141312]' : 'text-[#554E47]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate({ page: 'account' });
                }}
                className="cursor-pointer py-3.5 text-left text-sm text-[#554E47]"
              >
                Account &amp; Order Tracking
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
