import React from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Compass,
  Database,
  Flower2,
  MapPin,
  Mountain,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { HIMALAYAN_REGIONS, OBSERVATION_RECORDS, SPECIES_CATALOG } from '../data/floraData';
import HimalayanMoment from './HimalayanMoment';
import { pronounceFlowerName } from '../utils/speech';

export default function HomeSection({ onNavigate, onSelectSpecies, onOpenChat }) {
  const uniqueFamilies = new Set(SPECIES_CATALOG.map((s) => s.family)).size;
  const minElev = Math.min(...SPECIES_CATALOG.map((s) => s.elevation_min_m));
  const maxElev = Math.max(...SPECIES_CATALOG.map((s) => s.elevation_max_m));

  const featuredSpecies = SPECIES_CATALOG.slice(0, 4);

  return (
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-b-[2rem] bg-[#163B2D] text-[#F7F5EC] shadow-xl">
        <div className="absolute inset-0">
          <img
            src="/images/hero-himalayas.jpg"
            alt="Himalayan alpine meadow with wildflowers and snow-capped peaks"
            className="h-full w-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#163B2D]/92 via-[#163B2D]/72 to-[#163B2D]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#163B2D] via-transparent to-[#163B2D]/35" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C7D5C0]/35 bg-[#163B2D]/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[#C7D5C0] backdrop-blur-sm">
              <Mountain className="h-3.5 w-3.5 text-[#DDA8A8]" />
              <span>An Interactive Digital Atlas of Himalayan Flora</span>
            </div>

            <h1 className="font-editorial text-5xl font-bold tracking-tight text-[#F7F5EC] sm:text-6xl lg:text-7xl">
              BLOOMING HIMALAYAS
            </h1>

            <p className="mt-4 font-editorial text-2xl italic text-[#C7D5C0] sm:text-3xl">
              “Discover the extraordinary botanical world of the Himalayas.”
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#F7F5EC]/88 sm:text-lg">
              An interactive journey through Himalayan plant diversity, geographical patterns,
              flowering seasons and ecological discoveries — built to connect botanical reference
              data with spatial and statistical analysis.
            </p>

            <p className="mt-3 text-sm font-medium tracking-wide text-[#DDA8A8]">
              Where every flower tells a story, and every data point reveals a pattern.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('atlas')}
                className="inline-flex items-center gap-2 rounded-full bg-[#F7F5EC] px-6 py-3 text-sm font-semibold text-[#163B2D] shadow-md transition hover:bg-[#C7D5C0]"
              >
                <Flower2 className="h-4 w-4 text-[#426B4F]" />
                <span>Explore the Flora</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0]/50 bg-[#163B2D]/75 px-6 py-3 text-sm font-semibold text-[#F7F5EC] backdrop-blur-sm transition hover:border-[#F7F5EC] hover:bg-[#426B4F]"
              >
                <MapPin className="h-4 w-4 text-[#DDA8A8]" />
                <span>Explore the Map</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('observatory')}
                className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0]/50 bg-[#426B4F]/75 px-6 py-3 text-sm font-semibold text-[#F7F5EC] backdrop-blur-sm transition hover:bg-[#426B4F]"
              >
                <BarChart3 className="h-4 w-4 text-[#C7D5C0]" />
                <span>Discover the Data</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contribute')}
                className="inline-flex items-center gap-2 rounded-full border border-[#DDA8A8]/60 bg-[#163B2D]/65 px-5 py-3 text-sm font-semibold text-[#F7F5EC] backdrop-blur-sm transition hover:bg-[#92745B]"
              >
                <span>Contribute Sighting</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* DATASET-COMPUTED OVERVIEW METRICS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#C7D5C0] bg-white/75 p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#C7D5C0]/60 pb-5 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
                Live Dataset Overview
              </span>
              <h2 className="mt-1 font-editorial text-3xl font-bold text-[#163B2D]">
                Curated Botanical &amp; Geospatial Snapshot
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#163B2D]/70">
              All counts below are calculated directly from the loaded dataset: curated species
              profiles cross-checked with POWO/BSI plus{' '}
              <strong>{OBSERVATION_RECORDS.length} verified GBIF occurrence records</strong> across
              Indian Himalayan states.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="rounded-2xl bg-[#F7F5EC] p-4 border border-[#C7D5C0]/70">
              <p className="text-xs font-medium uppercase tracking-wider text-[#426B4F]">
                Curated Species
              </p>
              <p className="mt-2 font-editorial text-4xl font-bold text-[#163B2D]">
                {SPECIES_CATALOG.length}
              </p>
              <p className="mt-1 text-xs text-[#163B2D]/70">Verified botanical profiles</p>
            </div>

            <div className="rounded-2xl bg-[#F7F5EC] p-4 border border-[#C7D5C0]/70">
              <p className="text-xs font-medium uppercase tracking-wider text-[#426B4F]">
                Botanical Families
              </p>
              <p className="mt-2 font-editorial text-4xl font-bold text-[#163B2D]">
                {uniqueFamilies}
              </p>
              <p className="mt-1 text-xs text-[#163B2D]/70">Distinct taxonomic groups</p>
            </div>

            <div className="rounded-2xl bg-[#F7F5EC] p-4 border border-[#C7D5C0]/70">
              <p className="text-xs font-medium uppercase tracking-wider text-[#426B4F]">
                Himalayan Regions
              </p>
              <p className="mt-2 font-editorial text-4xl font-bold text-[#163B2D]">
                {HIMALAYAN_REGIONS.length}
              </p>
              <p className="mt-1 text-xs text-[#163B2D]/70">Indian Himalayan states &amp; UTs</p>
            </div>

            <div className="rounded-2xl bg-[#F7F5EC] p-4 border border-[#C7D5C0]/70">
              <p className="text-xs font-medium uppercase tracking-wider text-[#426B4F]">
                Verified GBIF Records
              </p>
              <p className="mt-2 font-editorial text-4xl font-bold text-[#163B2D]">
                {OBSERVATION_RECORDS.length}
              </p>
              <p className="mt-1 text-xs text-[#163B2D]/70">Indian Himalayan sightings</p>
            </div>

            <div className="col-span-2 rounded-2xl bg-[#163B2D] p-4 text-[#F7F5EC] lg:col-span-1">
              <p className="text-xs font-medium uppercase tracking-wider text-[#C7D5C0]">
                Elevation Band
              </p>
              <p className="mt-2 font-editorial text-3xl font-bold">
                {minElev.toLocaleString()}–{maxElev.toLocaleString()} m
              </p>
              <p className="mt-1 text-xs text-[#C7D5C0]/85">Montane to high alpine</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOUR PLATFORM PILLARS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
              Platform Architecture
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#163B2D] sm:text-4xl">
              Where Botanical Discovery Meets Data Science
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#426B4F] hover:text-[#163B2D]"
          >
            <Database className="h-4 w-4" />
            <span>Read Methodology (Behind the Atlas)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              id: 'atlas',
              icon: Flower2,
              title: 'Flora Explorer',
              subtitle: 'Searchable Species Library',
              desc: 'Inspect detailed taxonomic sheets, diagnostic traits, verified elevation ranges, and conservation notes.',
              accent: 'bg-[#426B4F]/10 text-[#163B2D]',
            },
            {
              id: 'map',
              icon: Compass,
              title: 'Geo Explorer',
              subtitle: 'Interactive Leaflet Atlas',
              desc: 'Navigate across J&K, Himachal, Uttarakhand, Sikkim, and Arunachal with regional fly-to filters.',
              accent: 'bg-[#92745B]/15 text-[#163B2D]',
            },
            {
              id: 'observatory',
              icon: BarChart3,
              title: 'Data Observatory',
              subtitle: 'Interactive Analytics',
              desc: 'Explore regional counts, monthly bloom curves, elevation scatter plots, family share, and density heatmaps.',
              accent: 'bg-[#163B2D] text-[#F7F5EC]',
            },
            {
              id: 'calendar',
              icon: CalendarDays,
              title: 'Bloom Calendar',
              subtitle: 'Seasonal Phenology',
              desc: 'Track spring and monsoon flowering pulses across all 12 months with peak vs. extended bloom bands.',
              accent: 'bg-[#DDA8A8]/30 text-[#163B2D]',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => onNavigate(pillar.id)}
                className="group flex flex-col justify-between rounded-3xl border border-[#C7D5C0] bg-white/80 p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#426B4F] hover:shadow-md"
              >
                <div>
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${pillar.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                    {pillar.subtitle}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl font-bold text-[#163B2D]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#163B2D]/75">{pillar.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#426B4F] group-hover:text-[#163B2D]">
                  <span>Open Module</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* A MOMENT IN THE HIMALAYAS */}
      <HimalayanMoment />

      {/* FEATURED SPECIMENS STRIP */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
              Field Specimen Highlights
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#163B2D] sm:text-4xl">
              Iconic Blooms Across Altitude Zones
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-white px-4 py-2 text-sm font-medium text-[#163B2D] transition hover:border-[#426B4F]"
            >
              <Sparkles className="h-4 w-4 text-[#92745B]" />
              <span>Ask Sharco AI</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('atlas')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#163B2D] px-5 py-2 text-sm font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
            >
              <span>View All {SPECIES_CATALOG.length} Species</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredSpecies.map((sp) => (
            <button
              key={sp.species_id}
              type="button"
              onClick={() => onSelectSpecies(sp)}
              className="group overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-56 overflow-hidden bg-[#163B2D]/10">
                <img
                  src={sp.image}
                  alt={`${sp.common_name} (${sp.scientific_name})`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#163B2D]/85 px-3 py-1 text-[11px] font-medium text-[#F7F5EC] backdrop-blur-sm">
                  {sp.family}
                </span>
                <span className="absolute bottom-3 right-3 rounded-full bg-[#F7F5EC]/92 px-2.5 py-1 font-mono text-[11px] font-medium text-[#163B2D]">
                  {sp.elevation_min_m.toLocaleString()}–{sp.elevation_max_m.toLocaleString()} m
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-2xl font-bold text-[#163B2D]">
                      {sp.common_name}
                    </h3>
                    <p className="text-xs italic text-[#92745B]">{sp.scientific_name}</p>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      pronounceFlowerName(sp.common_name, sp.scientific_name);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        pronounceFlowerName(sp.common_name, sp.scientific_name);
                      }
                    }}
                    title={`Pronounce ${sp.scientific_name}`}
                    aria-label={`Pronounce ${sp.common_name} (${sp.scientific_name})`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C7D5C0] bg-[#F7F5EC] text-[#163B2D] transition hover:border-[#426B4F] hover:bg-[#C7D5C0]/40"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#426B4F]" />
                  </span>
                </div>
                <p className="mt-2.5 line-clamp-2 text-sm text-[#163B2D]/75">{sp.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
