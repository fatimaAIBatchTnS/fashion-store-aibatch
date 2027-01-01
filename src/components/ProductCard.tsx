import { Eye, ShoppingBag } from 'lucide-react';
import { formatPkr } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import type { Product } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, setQuickViewProduct } = useStore();
  const discountPct =
    product.originalPricePkr && product.originalPricePkr > product.pricePkr
      ? Math.round(((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100)
      : 0;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2ECE4]">
        <button
          type="button"
          onClick={() => navigate({ page: 'product', slug: product.slug })}
          className="block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141312]"
          aria-label={`View details for ${product.name}`}
        >
          <SafeImage
            src={product.primaryImage}
            alt={`${product.name} — Pakistani women's ${product.category}`}
            objectPosition={product.objectPosition || '50% 18%'}
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
        </button>

        {/* Quiet single text note in corner, no pill badge clutter */}
        {(product.badgeText || discountPct > 0) && (
          <span className="pointer-events-none absolute top-3 left-3 bg-[#FAF8F5]/90 px-2.5 py-1 text-[11px] font-medium tracking-[0.04em] text-[#141312] backdrop-blur-[2px]">
            {product.badgeText || `${discountPct}% Off`}
          </span>
        )}

        {/* Hover action strip */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center gap-px bg-[#FAF8F5]/95 opacity-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => addToCart(product, 'M', product.colors[0].name, 1, true)}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 bg-[#141312] px-3 py-3 text-xs font-medium tracking-[0.04em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27] whitespace-nowrap"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Add to Bag
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex cursor-pointer items-center justify-center gap-1.5 border-t border-[#E3DBD0] bg-[#FAF8F5] px-4 py-3 text-xs font-medium text-[#141312] transition-colors hover:bg-[#F2ECE4] whitespace-nowrap"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Quick View
          </button>
        </div>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <p className="text-[11px] tracking-[0.06em] text-[#665E56]">
          {product.category}
          <span className="mx-1.5" aria-hidden="true">·</span>
          {product.pieces.split(' ')[0]}
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'product', slug: product.slug })}
          className="mt-1 cursor-pointer text-left text-[15px] font-medium leading-snug text-[#141312] transition-colors hover:text-[#9B6B63]"
        >
          {product.name}
        </button>

        <div className="mt-auto flex items-baseline gap-2.5 pt-2 tabular-nums">
          <span className="text-[14px] font-medium text-[#141312]">
            {formatPkr(product.pricePkr)}
          </span>
          {product.originalPricePkr && product.originalPricePkr > product.pricePkr && (
            <span className="text-[13px] text-[#665E56] line-through">
              {formatPkr(product.originalPricePkr)}
            </span>
          )}
        </div>

        {/* Mobile-friendly action row */}
        <div className="mt-2.5 flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => addToCart(product, 'M', product.colors[0].name, 1, true)}
            className="flex-1 cursor-pointer bg-[#141312] py-2.5 text-xs font-medium text-[#FAF8F5]"
          >
            Add to Bag
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="cursor-pointer border border-[#D8CEC2] px-3 py-2.5 text-xs font-medium text-[#141312]"
          >
            Quick View
          </button>
        </div>
      </div>
    </article>
  );
}
