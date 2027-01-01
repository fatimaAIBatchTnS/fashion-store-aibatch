import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES, FEATURED_COLLECTIONS } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductCategory } from '../types.ts';
import { SafeImage } from '../components/SafeImage.tsx';

const SECONDARY_GROUPS: Array<{ category: ProductCategory; summary: string; countNote: string }> = [
  { category: 'Formal Wear', summary: 'Tailored silk and organza suits for evening receptions, Nikah, and family dinners.', countNote: 'Evening & Dawat' },
  { category: 'Casual Wear', summary: 'Breathable everyday cotton-cambric and combed lawn cuts designed for warm climates.', countNote: 'Daily Ready-to-Wear' },
  { category: '3-Piece Suits', summary: 'Complete stitched shirt, trouser, and matching organza or chiffon dupatta sets.', countNote: 'Full Ensemble' },
];

export function CollectionsPage() {
  const { navigate } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#E3DBD0] pb-8">
        <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Seasonal Edits</p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#141312] sm:text-5xl">
          Collections
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#5D564E]">
          Explore Fashion&amp;Fashion&apos;s curated Pakistani womenswear categories—from airy summer lawn and minimalist 2-piece co-ords to hand-finished festive formals.
        </p>
      </div>

      {/* Primary editorial collections */}
      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        {FEATURED_COLLECTIONS.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => navigate({ page: 'shop', category: col.category })}
            className="group relative flex aspect-[4/3] w-full cursor-pointer flex-col justify-end overflow-hidden bg-[#EAE1D6] text-left"
          >
            <div className="absolute inset-0">
              <SafeImage
                src={col.image}
                alt={col.title}
                objectPosition={col.objectPosition}
                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/80 via-[#141312]/20 to-transparent" />
            </div>
            <div className="relative flex items-end justify-between p-7 text-[#FAF8F5]">
              <div>
                <h2 className="font-serif text-3xl font-medium">{col.title}</h2>
                <p className="mt-1 text-sm text-[#EDE7DF]/90">{col.subtitle}</p>
              </div>
              <span className="inline-flex h-10 w-10 items-center justify-center border border-[#FAF8F5]/60 transition-colors group-hover:bg-[#FAF8F5] group-hover:text-[#141312]">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Secondary typographic category rows */}
      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {SECONDARY_GROUPS.map((grp) => (
          <button
            key={grp.category}
            type="button"
            onClick={() => navigate({ page: 'shop', category: grp.category })}
            className="group flex cursor-pointer flex-col justify-between border border-[#E3DBD0] bg-[#FFFFFF] p-7 text-left transition-colors hover:border-[#141312]"
          >
            <div>
              <p className="text-[11px] tracking-[0.08em] text-[#9B6B63]">{grp.countNote}</p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-[#141312]">{grp.category}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#665E56]">{grp.summary}</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-[#141312]">
              Shop Category
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      {/* Karachi Flagship highlight */}
      <div className="mt-16 grid grid-cols-1 items-stretch border border-[#E3DBD0] bg-[#F2ECE4]/55 lg:grid-cols-12">
        <div className="min-h-[280px] overflow-hidden lg:col-span-7">
          <SafeImage
            src={BRAND_IMAGES.atelierKarachi}
            alt="Fashion&Fashion Malir Karachi flagship store"
            objectPosition="55% 35%"
          />
        </div>
        <div className="flex flex-col justify-center p-8 lg:col-span-5 lg:p-10">
          <p className="text-xs tracking-[0.12em] text-[#9B6B63]">In-Store Styling</p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#141312]">
            Visit Our 5+ Retail Stores Across Pakistan
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5D564E]">
            Experience our embroidered organza, silk, and summer lawn fabrics in person at our flagship in Malir, Karachi, or boutiques in Clifton, Lahore, Islamabad, and Rawalpindi.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'contact' })}
            className="mt-6 inline-flex w-fit cursor-pointer items-center gap-2 bg-[#141312] px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] hover:bg-[#2E2A27]"
          >
            View Store Locations
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
