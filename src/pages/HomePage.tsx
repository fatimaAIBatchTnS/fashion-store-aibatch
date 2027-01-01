import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BRAND_IMAGES,
  FEATURED_COLLECTIONS,
  TESTIMONIALS,
} from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { subscribeNewsletter } from '../lib/api.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

export function HomePage() {
  const { navigate, products } = useStore();
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState('');

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setSubState('error');
      setSubMessage('Please enter your email address.');
      return;
    }
    setSubState('submitting');
    setSubMessage('');
    try {
      const res = await subscribeNewsletter(trimmed);
      setSubState('success');
      setSubMessage(res.message);
      setEmail('');
    } catch (err) {
      setSubState('error');
      setSubMessage(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    }
  };

  return (
    <div>
      {/* 1. Split Editorial Hero Banner */}
      <section className="border-b border-[#E3DBD0] bg-[#FAF8F5]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-5 py-12 sm:px-8 sm:py-16 lg:col-span-5 lg:py-20 lg:pr-12">
            <p className="text-xs tracking-[0.14em] text-[#9B6B63]">
              Karachi Atelier · Est. 2016
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.4rem,4.2vw,3.9rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#141312]">
              Discover My Style
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#5D564E]">
              Contemporary Pakistani womenswear crafted in luminous organza, fine combed lawn, and pure blended silks—designed for effortless confidence from everyday wear to festive evenings.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#141312] px-7 py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27] whitespace-nowrap"
              >
                Shop Now
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'collections' })}
                className="cursor-pointer border-b border-[#141312] pb-1 text-xs font-medium tracking-[0.06em] text-[#141312] transition-colors hover:border-[#9B6B63] hover:text-[#9B6B63] whitespace-nowrap"
              >
                View Collections
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E3DBD0] pt-6 text-xs text-[#665E56]">
              <span>5+ Stores Across Pakistan</span>
              <span aria-hidden="true">·</span>
              <span>Cash on Delivery</span>
              <span aria-hidden="true">·</span>
              <span>Malir, Karachi</span>
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden bg-[#EFE8DF] sm:min-h-[520px] lg:col-span-7 lg:min-h-[620px]">
            <SafeImage
              src={BRAND_IMAGES.heroCampaign}
              alt="Pakistani female model wearing Fashion&Fashion ivory and soft blush embroidered luxury pret ensemble"
              objectPosition="80% 18%"
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E3DBD0] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.12em] text-[#9B6B63]">Seasonal Edit</p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'new' })}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start text-xs font-medium tracking-[0.06em] text-[#141312] transition-colors hover:text-[#9B6B63] sm:self-auto whitespace-nowrap"
          >
            View All New Arrivals
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. Featured Collections */}
      <section className="border-y border-[#E3DBD0] bg-[#F2ECE4]/55">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs tracking-[0.12em] text-[#9B6B63]">Curated Wardrobe</p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
                Featured Collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'collections' })}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start text-xs font-medium tracking-[0.06em] text-[#141312] transition-colors hover:text-[#9B6B63] sm:self-auto whitespace-nowrap"
            >
              Browse All Categories
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => navigate({ page: 'shop', category: col.category })}
                className="group relative flex aspect-[3/4] w-full cursor-pointer flex-col justify-end overflow-hidden bg-[#E8DFD4] text-left"
              >
                <div className="absolute inset-0">
                  <SafeImage
                    src={col.image}
                    alt={`${col.title} collection at Fashion&Fashion`}
                    objectPosition={col.objectPosition}
                    className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/80 via-[#141312]/20 to-transparent" />
                </div>
                <div className="relative p-6 text-[#FAF8F5]">
                  <h3 className="font-serif text-2xl font-medium">{col.title}</h3>
                  <p className="mt-1 text-xs text-[#EDE7DF]/90">{col.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E3DBD0] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.12em] text-[#9B6B63]">Client Favorites</p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
              Best Sellers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'best' })}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start text-xs font-medium tracking-[0.06em] text-[#141312] transition-colors hover:text-[#9B6B63] sm:self-auto whitespace-nowrap"
          >
            Shop All Favorites
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Promotional Campaign Banner */}
      <section className="relative overflow-hidden bg-[#1D1A18]">
        <div className="relative mx-auto flex min-h-[420px] max-w-7xl items-center px-4 py-16 sm:min-h-[460px] sm:px-6 lg:px-8">
          <div className="absolute inset-0">
            <SafeImage
              src={BRAND_IMAGES.atelierKarachi}
              alt="Fashion&Fashion modern Karachi boutique interior with blush pink and ivory Pakistani ensembles"
              objectPosition="65% 32%"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141312]/88 via-[#141312]/60 to-[#141312]/25" />
          </div>

          <div className="relative max-w-xl text-[#FAF8F5]">
            <p className="text-xs tracking-[0.14em] text-[#E7CFC9]">Festive Season Offer</p>
            <h2 className="mt-3 font-serif text-3xl font-medium leading-tight sm:text-5xl">
              Complimentary Delivery on Orders Above PKR 7,500
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#E7E0D7]">
              From our Malir flagship directly to your doorstep across Karachi, Lahore, Islamabad, and over 50 cities nationwide—with Cash on Delivery and Bank Transfer supported.
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', category: 'Festive Collection' })}
              className="mt-7 inline-flex cursor-pointer items-center gap-2 bg-[#FAF8F5] px-7 py-3.5 text-xs font-medium tracking-[0.08em] text-[#141312] transition-colors hover:bg-[#E7CFC9] whitespace-nowrap"
            >
              Explore Festive Edit
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Brand Introduction */}
      <section className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-22">
        <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Our Story</p>
        <h2 className="mt-3 font-serif text-3xl font-medium leading-snug text-[#141312] sm:text-4xl">
          Crafting Elegance for Pakistani Women Since 2016
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-[#5D564E]">
          Fashion&amp;Fashion was established in 2016 in Karachi, Pakistan, with a vision to bring elegance, quality, and contemporary fashion to Pakistani women. With our head office in Malir, Karachi, and more than five retail stores across Pakistan, every collection celebrates individuality, confidence, and timeless style.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 border-y border-[#E3DBD0] py-8 sm:grid-cols-3">
          <div>
            <p className="font-serif text-3xl font-medium tabular-nums text-[#141312]">2016</p>
            <p className="mt-1 text-xs tracking-[0.06em] text-[#665E56]">Founded in Karachi</p>
          </div>
          <div>
            <p className="font-serif text-3xl font-medium tabular-nums text-[#141312]">5+</p>
            <p className="mt-1 text-xs tracking-[0.06em] text-[#665E56]">Retail Stores Nationwide</p>
          </div>
          <div>
            <p className="font-serif text-3xl font-medium text-[#141312]">Malir</p>
            <p className="mt-1 text-xs tracking-[0.06em] text-[#665E56]">Flagship &amp; Head Office</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'about' })}
          className="mt-8 inline-flex cursor-pointer items-center gap-1.5 border-b border-[#141312] pb-1 text-xs font-medium tracking-[0.06em] text-[#141312] transition-colors hover:border-[#9B6B63] hover:text-[#9B6B63]"
        >
          Read Our Heritage Story
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>

      {/* 7. Customer Testimonials */}
      <section className="border-y border-[#E3DBD0] bg-[#F2ECE4]/45">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="text-center">
            <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Client Voices</p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
              Worn Across Pakistan
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.id}
                className="flex flex-col justify-between border border-[#E3DBD0] bg-[#FAF8F5] p-6 sm:p-7"
              >
                <blockquote className="text-sm leading-relaxed text-[#2F2A26]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 border-t border-[#ECE5DC] pt-4">
                  <p className="text-sm font-medium text-[#141312]">{t.name}</p>
                  <p className="mt-0.5 text-xs text-[#665E56]">
                    {t.city}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {t.purchase}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Newsletter Subscription */}
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-22">
        <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Newsletter</p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
          Receive Seasonal Previews &amp; Private Invitations
        </h2>
        <p className="mt-3 text-sm text-[#665E56]">
          Early access to lawn launches, festive edits, and in-store events in Karachi, Lahore, and Islamabad.
        </p>

        <form onSubmit={handleNewsletter} className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 border border-[#D8CEC2] bg-[#FFFFFF] px-4 py-3 text-sm text-[#141312] placeholder:text-[#8A8178] focus:border-[#141312] focus:outline-none"
            aria-label="Email address for newsletter"
          />
          <button
            type="submit"
            disabled={subState === 'submitting'}
            className="cursor-pointer bg-[#141312] px-6 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] transition-colors hover:bg-[#2E2A27] disabled:opacity-60 whitespace-nowrap"
          >
            {subState === 'submitting' ? 'Saving…' : 'Subscribe'}
          </button>
        </form>

        {subMessage && (
          <p
            className={`mt-3 text-xs ${
              subState === 'error' ? 'text-[#8F352E]' : 'text-[#554E47]'
            }`}
            role="status"
          >
            {subMessage}
          </p>
        )}
      </section>
    </div>
  );
}
