import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES } from '../data/catalog.ts';
import { useStore } from '../context/StoreContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

export function AboutPage() {
  const { navigate } = useStore();

  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-[#E3DBD0] bg-[#FAF8F5]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:col-span-6 lg:pr-12">
            <p className="text-xs tracking-[0.14em] text-[#9B6B63]">About Us · Est. 2016</p>
            <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#141312] sm:text-5xl">
              Elegance Rooted in Karachi
            </h1>
            <p className="mt-6 text-[15px] leading-relaxed text-[#2F2A26]">
              Fashion&amp;Fashion was established in 2016 in Karachi, Pakistan, with a vision to bring elegance, quality, and contemporary fashion to Pakistani women. Over the years, we have grown into a recognized fashion destination with more than five retail stores across Pakistan. Our passion is to create clothing that celebrates individuality, confidence, and timeless style.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#665E56]">
              From our head office in Malir, Karachi, our design and tailoring teams work closely with local karigars, embroidery ateliers, and textile mills to craft breathable everyday lawn, tailored luxury pret, and heirloom festive formals.
            </p>
          </div>
          <div className="min-h-[360px] overflow-hidden bg-[#EFE8DF] lg:col-span-6">
            <SafeImage
              src={BRAND_IMAGES.atelierKarachi}
              alt="Fashion&Fashion atelier and flagship boutique in Karachi"
              objectPosition="60% 30%"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* Brand Milestones */}
      <section className="border-b border-[#E3DBD0] bg-[#F2ECE4]/55">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="border-b border-[#DFD6CB] pb-6 sm:border-r sm:border-b-0 sm:pr-8 sm:pb-0">
            <p className="font-serif text-4xl font-medium tabular-nums text-[#141312]">2016</p>
            <h2 className="mt-2 font-sans text-xs font-medium tracking-[0.08em] text-[#9B6B63]">
              Established
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5D564E]">
              Founded in Karachi with a singular focus on clean tailoring and authentic Pakistani fabrics.
            </p>
          </div>
          <div className="border-b border-[#DFD6CB] pb-6 sm:border-r sm:border-b-0 sm:pr-8 sm:pb-0">
            <p className="font-serif text-4xl font-medium text-[#141312]">Malir, Karachi</p>
            <h2 className="mt-2 font-sans text-xs font-medium tracking-[0.08em] text-[#9B6B63]">
              Head Office &amp; Atelier
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5D564E]">
              Our central studio, quality inspection room, and flagship showroom serving clients across Karachi.
            </p>
          </div>
          <div>
            <p className="font-serif text-4xl font-medium tabular-nums text-[#141312]">5+ Stores</p>
            <h2 className="mt-2 font-sans text-xs font-medium tracking-[0.08em] text-[#9B6B63]">
              Nationwide Presence
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5D564E]">
              Retail destinations in Karachi, Lahore, Islamabad, and Rawalpindi with nationwide online delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Values & Mission */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.14em] text-[#9B6B63]">Our Philosophy</p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#141312] sm:text-4xl">
              Values &amp; Mission
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5D564E]">
              Our mission is to make thoughtfully tailored Pakistani fashion effortless to wear and enduring in quality—bridging classic artisanal embroidery with minimalist modern silhouettes.
            </p>
            <div className="mt-8 aspect-[3/4] max-w-sm overflow-hidden bg-[#EFE8DF]">
              <SafeImage
                src={BRAND_IMAGES.festiveBeigeFormal}
                alt="Handcrafted Pakistani festive embroidery by Fashion&Fashion"
                objectPosition="50% 15%"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center divide-y divide-[#E3DBD0] lg:col-span-7">
            {[
              {
                num: '01.',
                title: 'Craftsmanship & Honest Fabric',
                text: 'Every seasonal collection begins with fabric integrity—pure combed lawn built for summer heat, opaque cotton-cambric, and luminous blended silks finished with restrained handwork.',
              },
              {
                num: '02.',
                title: 'Designed for Confidence',
                text: 'From university and workplace mornings to family dawats and festive nights, our silhouettes honor modesty and movement without compromising modern polish.',
              },
              {
                num: '03.',
                title: 'Accessible Luxury',
                text: 'We believe refined Pakistani pret should offer lasting seams, true-to-size tailoring, and attentive client care—priced transparently in PKR with honest nationwide delivery.',
              },
              {
                num: '04.',
                title: 'Community & Local Artisans',
                text: 'Since opening in Malir in 2016, we have partnered continuously with Karachi-based master tailors, pattern makers, and embroidery karigars.',
              },
            ].map((val) => (
              <div key={val.num} className="py-7 first:pt-0 last:pb-0">
                <p className="font-serif text-2xl font-medium text-[#141312]">
                  <span className="mr-2 text-[#9B6B63]">{val.num}</span>
                  {val.title}
                </p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5D564E]">{val.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#E3DBD0] pt-8">
          <p className="font-serif text-2xl text-[#141312]">
            Explore our latest designs online or in store.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#141312] px-6 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF8F5] hover:bg-[#2E2A27]"
            >
              Shop Collection
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'contact' })}
              className="cursor-pointer border border-[#D8CEC2] px-6 py-3 text-xs font-medium text-[#141312] hover:border-[#141312]"
            >
              Visit Our Stores
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
