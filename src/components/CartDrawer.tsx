import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPkr, FREE_SHIPPING_THRESHOLD_PKR } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { SafeImage } from './SafeImage.tsx';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotalPkr,
    shippingPkr,
    totalPkr,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_PKR - subtotalPkr);
  const progressPct = Math.min(100, (subtotalPkr / FREE_SHIPPING_THRESHOLD_PKR) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="absolute inset-0 bg-[#141312]/45 backdrop-blur-[1px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E3DBD0] px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#141312]">Shopping Bag</h2>
            <p className="text-xs text-[#665E56] tabular-nums">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="cursor-pointer p-2 text-[#665E56] transition-colors hover:text-[#141312]"
            aria-label="Close shopping bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free delivery threshold indicator */}
        {cart.length > 0 && (
          <div className="border-b border-[#E3DBD0] bg-[#F2ECE4]/70 px-6 py-3">
            <p className="text-xs text-[#262321] tabular-nums">
              {remainingForFreeShipping === 0
                ? 'You have unlocked complimentary nationwide delivery across Pakistan.'
                : `Add ${formatPkr(remainingForFreeShipping)} more for complimentary nationwide delivery.`}
            </p>
            <div className="mt-2 h-1 w-full bg-[#DFD6CB]">
              <div
                className="h-full bg-[#141312] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 stroke-[1.25] text-[#9B6B63]" aria-hidden="true" />
              <p className="mt-4 font-serif text-xl text-[#141312]">Your bag is currently empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-[#665E56]">
                Explore our latest stitched luxury pret, breathable lawn, and festive collections.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ page: 'shop' });
                }}
                className="mt-6 cursor-pointer bg-[#141312] px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27]"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E3DBD0]">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate({ page: 'product', slug: item.slug });
                    }}
                    className="h-24 w-20 shrink-0 cursor-pointer overflow-hidden bg-[#F2ECE4]"
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      objectPosition={item.objectPosition || '50% 18%'}
                    />
                  </button>

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          navigate({ page: 'product', slug: item.slug });
                        }}
                        className="cursor-pointer text-left text-sm font-medium leading-snug text-[#141312] hover:text-[#9B6B63]"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="cursor-pointer p-1 text-[#665E56] transition-colors hover:text-[#141312]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-[#665E56]">
                      Size {item.size}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {item.color}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-[#D8CEC2]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="cursor-pointer px-2.5 py-1.5 text-[#141312] hover:bg-[#F2ECE4]"
                          aria-label={`Decrease quantity for ${item.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-medium tabular-nums text-[#141312]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="cursor-pointer px-2.5 py-1.5 text-[#141312] hover:bg-[#F2ECE4]"
                          aria-label={`Increase quantity for ${item.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-medium tabular-nums text-[#141312]">
                        {formatPkr(item.pricePkr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E3DBD0] bg-[#FAF8F5] px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#665E56]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#141312]">{formatPkr(subtotalPkr)}</span>
              </div>
              <div className="flex items-center justify-between text-[#665E56]">
                <span>Nationwide Delivery</span>
                <span className="tabular-nums text-[#141312]">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E3DBD0] pt-2.5 text-base font-medium text-[#141312]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate({ page: 'checkout' });
              }}
              className="mt-4 w-full cursor-pointer bg-[#141312] py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27]"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
