import React, { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

const HIMALAYAN_MOMENTS = [
  {
    image: '/images/brahma-kamal.jpg',
    title: 'Thermoregulation Above 4,000 Meters',
    species: 'Saussurea obvallata (Brahma Kamal)',
    fact: 'Some alpine flowers have adapted to survive in environments where growing seasons are extremely short. Brahma Kamal’s translucent papery bracts act like a miniature greenhouse, trapping solar warmth around its florets.',
  },
  {
    image: '/images/himalayan-blue-poppy.jpg',
    title: 'True Blue in the Monsoon Mist',
    species: 'Meconopsis grandis (Himalayan Blue Poppy)',
    fact: 'True sky-blue pigmentation is rare in flowering plants. Himalayan Blue Poppies rely on specialized anthocyanin-metal complexes that stand out starkly to bumblebees amid misty Eastern Himalayan slopes.',
  },
  {
    image: '/images/leontopodium-himalayanum.jpg',
    title: 'Natural Ultraviolet Shielding',
    species: 'Leontopodium himalayanum (Himalayan Edelweiss)',
    fact: 'At elevations up to 5,500 meters, solar UV radiation is intense. The dense silvery-white woolly hairs on Edelweiss bracts scatter harmful ultraviolet light while keeping delicate central florets insulated.',
  },
  {
    image: '/images/rhododendron-arboreum.jpg',
    title: 'Keystone of Spring Mountain Forests',
    species: 'Rhododendron arboreum (Buransh)',
    fact: 'Blooming from March to May across 1,200–3,600 meters, Tree Rhododendron provides crucial early-season nectar for Himalayan sunbirds and mountain bees just as winter recedes.',
  },
];

function getDayOfYearIndex() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  return day % HIMALAYAN_MOMENTS.length;
}

export default function HimalayanMoment() {
  const [index, setIndex] = useState(() => getDayOfYearIndex());
  const moment = HIMALAYAN_MOMENTS[index];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-[#C7D5C0] bg-[#163B2D] text-[#F7F5EC] shadow-md">
        <div className="grid items-center lg:grid-cols-12">
          <div className="relative h-64 overflow-hidden lg:col-span-5 lg:h-full lg:min-h-[19rem]">
            <img
              src={moment.image}
              alt={moment.species}
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#163B2D]/70 hidden lg:block" />
          </div>

          <div className="space-y-4 p-6 sm:p-10 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D5C0]/35 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C7D5C0]">
                <Sparkles className="h-3.5 w-3.5 text-[#DDA8A8]" />
                <span>A Moment in the Himalayas</span>
              </span>

              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % HIMALAYAN_MOMENTS.length)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D5C0]/35 px-3 py-1 text-xs font-medium text-[#C7D5C0] transition hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Next Moment</span>
              </button>
            </div>

            <h2 className="font-editorial text-3xl font-bold text-[#F7F5EC] sm:text-4xl">
              {moment.title}
            </h2>
            <p className="text-xs font-medium italic text-[#DDA8A8]">{moment.species}</p>
            <p className="text-sm leading-relaxed text-[#F7F5EC]/88 sm:text-base">{moment.fact}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
