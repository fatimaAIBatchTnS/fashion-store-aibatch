import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus, RefreshCw, Ruler, ShieldCheck, Truck } from 'lucide-react';
import { formatPkr } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductSize } from '../types.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SizeGuideModal } from '../components/SizeGuideModal.tsx';

interface ProductDetailsPageProps {
  slug: string;
}

export function ProductDetailsPage({ slug }: ProductDetailsPageProps) {
  const { products, navigate, addToCart } = useStore();
  const product = products.find((p) => p.slug === slug);

  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const [size, setSize] = useState<ProductSize>('M');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveViewIdx(0);
      setSize('M');
      setColor(product.colors[0]?.name || '');
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#141312]">Design Not Found</h1>
        <p className="mt-2 text-sm text-[#665E56]">
          The piece you are looking for may have moved or sold out.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 cursor-pointer bg-[#141312] px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5]"
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  const activeView = product.gallery[activeViewIdx] || product.gallery[0];
  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.isBestSeller))
    .slice(0, 4);

  const discountPct =
    product.originalPricePkr && product.originalPricePkr > product.pricePkr
      ? Math.round(((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-[#665E56]">
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="inline-flex cursor-pointer items-center gap-1 hover:text-[#141312]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Shop
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: product.category })}
          className="cursor-pointer hover:text-[#141312]"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#141312]">{product.name}</span>
      </div>

      {/* Main split PDP module */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-7">
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            {/* Thumbnails */}
            <div className="flex gap-3 overflow-x-auto sm:w-24 sm:shrink-0 sm:flex-col">
              {product.gallery.map((view, idx) => {
                const active = idx === activeViewIdx;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveViewIdx(idx)}
                    className={`relative aspect-[3/4] w-20 shrink-0 cursor-pointer overflow-hidden border transition-colors sm:w-full ${
                      active ? 'border-[#141312]' : 'border-[#E3DBD0] opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`View ${view.label}`}
                  >
                    {view.type === 'fabric' ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFE8DE] p-2 text-center">
                        <span className="font-serif text-xs font-medium text-[#141312]">Fabric</span>
                        <span className="mt-0.5 text-[10px] text-[#665E56]">Craft</span>
                      </div>
                    ) : (
                      <SafeImage
                        src={view.src || product.primaryImage}
                        alt={view.label}
                        objectPosition={view.objectPosition || '50% 18%'}
                        scale={view.scale || 1}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active display image / fabric card */}
            <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-[#F2ECE4]">
              {activeView.type === 'fabric' ? (
                <div className="flex h-full w-full flex-col justify-between bg-[#EFE8DE] p-8 sm:p-12">
                  <div>
                    <p className="text-xs tracking-[0.12em] text-[#9B6B63]">Material &amp; Finishing</p>
                    <h2 className="mt-3 font-serif text-3xl font-medium text-[#141312]">
                      {product.fabric}
                    </h2>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-[#554E47]">
                      {activeView.fabricNote}
                    </p>
                  </div>

                  <div className="border-t border-[#D8CEC2] pt-6">
                    <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-[#665E56]">Includes</dt>
                        <dd className="mt-1 font-medium text-[#141312]">{product.pieces}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#665E56]">Care</dt>
                        <dd className="mt-1 text-[#141312]">{product.careInstructions}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              ) : (
                <SafeImage
                  src={activeView.src || product.primaryImage}
                  alt={`${product.name} — ${activeView.label}`}
                  objectPosition={activeView.objectPosition || '50% 18%'}
                  scale={activeView.scale || 1}
                  loading="eager"
                />
              )}
              <span className="absolute right-3 bottom-3 bg-[#FAF8F5]/90 px-2.5 py-1 text-[11px] text-[#2F2A26]">
                {activeView.label}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Module */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs tracking-[0.08em] text-[#665E56]">
              {product.category}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {product.sku}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#141312] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-medium text-[#141312]">
                {formatPkr(product.pricePkr)}
              </span>
              {product.originalPricePkr && product.originalPricePkr > product.pricePkr && (
                <>
                  <span className="text-base text-[#665E56] line-through">
                    {formatPkr(product.originalPricePkr)}
                  </span>
                  <span className="text-xs font-medium text-[#9B6B63]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#554E47]">{product.description}</p>
            <p className="mt-2 text-xs text-[#665E56]">{product.pieces}</p>

            {/* Color selector */}
            <div className="mt-6 border-t border-[#E3DBD0] pt-5">
              <p className="text-xs font-medium text-[#141312]">
                Color: <span className="font-normal text-[#665E56]">{color}</span>
              </p>
              <div className="mt-2.5 flex items-center gap-3">
                {product.colors.map((c) => {
                  const active = color === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColor(c.name)}
                      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                        active ? 'border-[#141312] p-0.5' : 'border-transparent hover:border-[#C8BEB2]'
                      }`}
                      aria-label={`Color ${c.name}`}
                      title={c.name}
                    >
                      <span
                        className="h-full w-full rounded-full border border-[#141312]/15"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size selector + Size guide */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#141312]">Select Size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#665E56] underline underline-offset-4 hover:text-[#141312]"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  Size Guide
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`min-w-[48px] cursor-pointer border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                      size === s
                        ? 'border-[#141312] bg-[#141312] text-[#FAF8F5]'
                        : 'border-[#D8CEC2] text-[#141312] hover:border-[#141312]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + CTAs */}
            <div className="mt-7 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#D8CEC2] bg-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="cursor-pointer px-3.5 py-3.5 text-[#141312] hover:bg-[#F2ECE4]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[36px] text-center text-sm font-medium tabular-nums text-[#141312]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="cursor-pointer px-3.5 py-3.5 text-[#141312] hover:bg-[#F2ECE4]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, size, color || product.colors[0].name, quantity, true)}
                  className="flex-1 cursor-pointer bg-[#141312] py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27]"
                >
                  Add to Cart — {formatPkr(product.pricePkr * quantity)}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, size, color || product.colors[0].name, quantity, false);
                  navigate({ page: 'checkout' });
                }}
                className="w-full cursor-pointer border border-[#141312] bg-transparent py-3.5 text-xs font-medium tracking-[0.08em] text-[#141312] transition-colors hover:bg-[#F2ECE4]"
              >
                Buy Now
              </button>
            </div>

            {/* Fabric & Delivery Details */}
            <div className="mt-8 space-y-4 border-t border-[#E3DBD0] pt-6 text-sm text-[#554E47]">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6B63]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#141312]">Nationwide Delivery</p>
                  <p className="text-xs leading-relaxed text-[#665E56]">
                    Dispatched from Karachi within 24–48 hours. Estimated delivery 3–5 business days across Pakistan. Free above PKR 7,500.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6B63]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#141312]">14-Day Exchange &amp; Returns</p>
                  <p className="text-xs leading-relaxed text-[#665E56]">
                    Unworn items with original tags may be exchanged online or at any of our 5+ stores in Karachi, Lahore, Islamabad, and Rawalpindi.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6B63]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#141312]">Fabric &amp; Care</p>
                  <p className="text-xs leading-relaxed text-[#665E56]">
                    {product.fabric}. {product.careInstructions}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      <section className="mt-20 border-t border-[#E3DBD0] pt-14">
        <h2 className="font-serif text-3xl font-medium text-[#141312]">You May Also Like</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}
