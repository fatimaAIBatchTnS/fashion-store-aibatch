import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ALL_CATEGORIES, formatPkr } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { fetchProducts } from '../lib/api.ts';
import type { Product, ProductSize } from '../types.ts';
import { ProductCard } from '../components/ProductCard.tsx';

interface ShopPageProps {
  initialCategory?: string;
  initialFilter?: 'new' | 'best' | 'collections';
  initialSearch?: string;
}

const SIZES: Array<'All' | ProductSize> = ['All', 'XS', 'S', 'M', 'L', 'XL'];

const COLOR_FILTERS = [
  { label: 'All Colors', value: 'All' },
  { label: 'Black / Charcoal', value: 'black' },
  { label: 'Blush / Rose', value: 'blush' },
  { label: 'Ivory / Stone', value: 'ivory' },
  { label: 'Beige / Sandstone', value: 'beige' },
];

const PRICE_RANGES = [
  { label: 'All Prices', min: 0, max: 50000 },
  { label: 'Under PKR 8,000', min: 0, max: 8000 },
  { label: 'PKR 8,000 – 16,000', min: 8000, max: 16000 },
  { label: 'Above PKR 16,000', min: 16000, max: 50000 },
];

export function ShopPage({ initialCategory, initialFilter, initialSearch }: ShopPageProps) {
  const { products: fallbackProducts } = useStore();
  const [category, setCategory] = useState<string>(initialCategory || 'All');
  const [search, setSearch] = useState<string>(initialSearch || '');
  const [size, setSize] = useState<'All' | ProductSize>('All');
  const [color, setColor] = useState<string>('All');
  const [priceIdx, setPriceIdx] = useState<number>(0);
  const [sort, setSort] = useState<string>(initialFilter === 'new' ? 'newest' : 'featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const [items, setItems] = useState<Product[]>(fallbackProducts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(initialCategory || 'All');
    setSearch(initialSearch || '');
    setSort(initialFilter === 'new' ? 'newest' : 'featured');
  }, [initialCategory, initialFilter, initialSearch]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const range = PRICE_RANGES[priceIdx];

    fetchProducts({
      category: category === 'All' ? undefined : category,
      search: search.trim() || undefined,
      size: size === 'All' ? undefined : size,
      color: color === 'All' ? undefined : color,
      minPrice: range.min,
      maxPrice: range.max,
      sort,
      filter: initialFilter === 'new' || initialFilter === 'best' ? initialFilter : undefined,
    })
      .then((res) => {
        if (!cancelled) {
          setItems(res);
          setLoading(false);
        }
      })
      .catch(() => {
        // Fallback client-side filtering if API momentarily unreachable
        if (!cancelled) {
          const filtered = fallbackProducts.filter((p) => {
            if (initialFilter === 'new' && !p.isNewArrival) return false;
            if (initialFilter === 'best' && !p.isBestSeller) return false;
            if (category !== 'All' && p.category !== category && !p.tags.includes(category as typeof p.category)) {
              return false;
            }
            if (size !== 'All' && !p.sizes.includes(size)) return false;
            if (color !== 'All' && !p.colors.some((c) => c.name.toLowerCase().includes(color))) return false;
            if (p.pricePkr < range.min || p.pricePkr > range.max) return false;
            if (search.trim()) {
              const q = search.trim().toLowerCase();
              return (
                p.name.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                p.shortDescription.toLowerCase().includes(q)
              );
            }
            return true;
          });
          setItems(filtered);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [category, search, size, color, priceIdx, sort, initialFilter, fallbackProducts]);

  const pageTitle = useMemo(() => {
    if (initialFilter === 'new') return 'New Arrivals';
    if (initialFilter === 'best') return 'Best Sellers';
    if (category !== 'All') return category;
    return 'Women\'s Collection';
  }, [initialFilter, category]);

  const hasActiveFilters = category !== 'All' || search.trim() !== '' || size !== 'All' || color !== 'All' || priceIdx !== 0;

  const resetFilters = () => {
    setCategory('All');
    setSearch('');
    setSize('All');
    setColor('All');
    setPriceIdx(0);
    setSort('featured');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Page header */}
      <div className="border-b border-[#E3DBD0] pb-6">
        <p className="text-xs tracking-[0.12em] text-[#9B6B63]">
          Fashion&amp;Fashion Catalog · Prices in PKR
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-serif text-3xl font-medium text-[#141312] sm:text-5xl">
            {pageTitle}
          </h1>
          <p className="text-xs text-[#665E56] tabular-nums">
            Showing {items.length} {items.length === 1 ? 'design' : 'designs'}
          </p>
        </div>

        {/* Category quick buttons */}
        <div className="mt-6 flex flex-wrap gap-2">
          {['All', ...ALL_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer border px-3.5 py-2 text-xs transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#141312] bg-[#141312] text-[#FAF8F5]'
                    : 'border-[#D8CEC2] bg-transparent text-[#2F2A26] hover:border-[#141312]'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar: Search + Mobile filter toggle + Sort */}
      <div className="flex flex-col gap-3 border-b border-[#E3DBD0] py-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#665E56]" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, fabric, or style…"
            className="w-full border border-[#D8CEC2] bg-[#FFFFFF] py-2.5 pr-9 pl-9 text-sm text-[#141312] placeholder:text-[#8A8178] focus:border-[#141312] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#665E56] hover:text-[#141312]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 md:justify-end">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#D8CEC2] px-4 py-2.5 text-xs font-medium text-[#141312] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            {showFiltersMobile ? 'Hide Filters' : 'Filters'}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs text-[#665E56] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="cursor-pointer border border-[#D8CEC2] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#141312] focus:border-[#141312] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main layout: Sidebar filters + Product Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className={`${showFiltersMobile ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
          <div className="space-y-7 border-b border-[#E3DBD0] pb-6 lg:border-b-0 lg:pr-4">
            {/* Price filter */}
            <div>
              <h2 className="font-sans text-xs font-medium tracking-[0.08em] text-[#141312]">
                Price Range (PKR)
              </h2>
              <div className="mt-3 space-y-2">
                {PRICE_RANGES.map((range, idx) => (
                  <button
                    key={range.label}
                    type="button"
                    onClick={() => setPriceIdx(idx)}
                    className={`block w-full cursor-pointer text-left text-sm transition-colors ${
                      priceIdx === idx ? 'font-medium text-[#141312] underline underline-offset-4' : 'text-[#665E56] hover:text-[#141312]'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Size filter */}
            <div className="border-t border-[#E3DBD0] pt-6">
              <h2 className="font-sans text-xs font-medium tracking-[0.08em] text-[#141312]">
                Size
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`min-w-[42px] cursor-pointer border px-2.5 py-2 text-xs font-medium transition-colors ${
                      size === s
                        ? 'border-[#141312] bg-[#141312] text-[#FAF8F5]'
                        : 'border-[#D8CEC2] text-[#2F2A26] hover:border-[#141312]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Color filter */}
            <div className="border-t border-[#E3DBD0] pt-6">
              <h2 className="font-sans text-xs font-medium tracking-[0.08em] text-[#141312]">
                Color Palette
              </h2>
              <div className="mt-3 space-y-2">
                {COLOR_FILTERS.map((cf) => (
                  <button
                    key={cf.value}
                    type="button"
                    onClick={() => setColor(cf.value)}
                    className={`block w-full cursor-pointer text-left text-sm transition-colors ${
                      color === cf.value ? 'font-medium text-[#141312] underline underline-offset-4' : 'text-[#665E56] hover:text-[#141312]'
                    }`}
                  >
                    {cf.label}
                  </button>
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <div className="border-t border-[#E3DBD0] pt-5">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer text-xs font-medium text-[#9B6B63] underline underline-offset-4 hover:text-[#141312]"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            <div className="border-t border-[#E3DBD0] pt-5 text-xs leading-relaxed text-[#665E56]">
              Complimentary nationwide delivery across Pakistan on orders above {formatPkr(7500)}.
            </div>
          </div>
        </aside>

        {/* Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="animate-pulse">
                  <div className="aspect-[3/4] w-full bg-[#ECE5DC]" />
                  <div className="mt-3 h-3 w-24 bg-[#ECE5DC]" />
                  <div className="mt-2 h-4 w-48 bg-[#ECE5DC]" />
                  <div className="mt-2 h-4 w-28 bg-[#ECE5DC]" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="border border-[#E3DBD0] bg-[#FFFFFF] px-6 py-16 text-center">
              <p className="font-serif text-2xl text-[#141312]">No ensembles match your selection</p>
              <p className="mt-2 text-sm text-[#665E56]">
                Try clearing a filter or exploring another category in our collection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 cursor-pointer bg-[#141312] px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] hover:bg-[#2E2A27]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
