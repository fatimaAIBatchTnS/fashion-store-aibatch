import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { formatPkr } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductSize } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, navigate } = useStore();
  const [size, setSize] = useState<ProductSize>('M');
  const [color, setColor] = useState<string>('');

  useEffect(() => {
    if (quickViewProduct) {
      setSize('M');
      setColor(quickViewProduct.colors[0]?.name || '');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141312]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden bg-[#FAF8F5] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-3 right-3 z-10 cursor-pointer bg-[#FAF8F5]/90 p-2 text-[#141312] transition-colors hover:bg-[#F2ECE4]"
          aria-label="Close quick view"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-[3/4] w-full overflow-hidden bg-[#F2ECE4] md:aspect-auto md:min-h-[460px]">
          <SafeImage
            src={product.primaryImage}
            alt={product.name}
            objectPosition={product.objectPosition || '50% 18%'}
          />
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-[11px] tracking-[0.08em] text-[#665E56]">
              {product.category}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {product.sku}
            </p>
            <h2 id="quick-view-title" className="mt-2 font-serif text-2xl font-medium leading-tight text-[#141312]">
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
              <span className="text-lg font-medium text-[#141312]">{formatPkr(product.pricePkr)}</span>
              {product.originalPricePkr && product.originalPricePkr > product.pricePkr && (
                <span className="text-sm text-[#665E56] line-through">
                  {formatPkr(product.originalPricePkr)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#665E56]">{product.shortDescription}</p>

            {/* Color selector */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#141312]">
                Color: <span className="font-normal text-[#665E56]">{color}</span>
              </p>
              <div className="mt-2 flex items-center gap-2.5">
                {product.colors.map((c) => {
                  const active = color === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColor(c.name)}
                      className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                        active ? 'border-[#141312] p-0.5' : 'border-transparent'
                      }`}
                      aria-label={`Select color ${c.name}`}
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

            {/* Size selector */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#141312]">Size</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`min-w-[44px] cursor-pointer border px-3 py-2 text-xs font-medium transition-colors ${
                      size === s
                        ? 'border-[#141312] bg-[#141312] text-[#FAF8F5]'
                        : 'border-[#D8CEC2] bg-transparent text-[#141312] hover:border-[#141312]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-[#E3DBD0] pt-5">
            <button
              type="button"
              onClick={() => {
                addToCart(product, size, color || product.colors[0].name, 1, true);
                setQuickViewProduct(null);
              }}
              className="w-full cursor-pointer bg-[#141312] py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27]"
            >
              Add to Bag — {formatPkr(product.pricePkr)}
            </button>
            <button
              type="button"
              onClick={() => {
                const slug = product.slug;
                setQuickViewProduct(null);
                navigate({ page: 'product', slug });
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 border border-[#D8CEC2] py-2.5 text-xs font-medium text-[#141312] transition-colors hover:border-[#141312]"
            >
              View Full Product Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
