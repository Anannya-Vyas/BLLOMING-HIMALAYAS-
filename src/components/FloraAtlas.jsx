import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ExternalLink,
  Filter,
  Leaf,
  MapPin,
  Mountain,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { HIMALAYAN_REGIONS, MONTHS, SPECIES_CATALOG } from '../data/floraData';
import { pronounceFlowerName, SPECIES_PRONUNCIATIONS } from '../utils/speech';

function formatMonths(start, end) {
  const s = MONTHS.find((m) => m.index === start)?.name;
  const e = MONTHS.find((m) => m.index === end)?.name;
  return s && e ? `${s} – ${e}` : 'Requires verification';
}

function getBadgeStyle(badge) {
  if (badge.includes('Endangered')) {
    return 'bg-[#DDA8A8]/35 text-[#7a2e2e] border-[#DDA8A8]';
  }
  if (badge.includes('Watch')) {
    return 'bg-[#92745B]/20 text-[#5c4532] border-[#92745B]/40';
  }
  if (badge.includes('Least Concern')) {
    return 'bg-[#C7D5C0]/60 text-[#163B2D] border-[#426B4F]/30';
  }
  return 'bg-[#F7F5EC] text-[#163B2D]/75 border-[#C7D5C0]';
}

export function SpeciesProfileView({ species, onBack, onLocateOnMap, onAskFlora }) {
  const elevMinPct = Math.max(0, Math.round(((species.elevation_min_m - 1000) / 5000) * 100));
  const elevWidthPct = Math.max(
    8,
    Math.round(((species.elevation_max_m - species.elevation_min_m) / 5000) * 100)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-white px-4 py-2 text-sm font-medium text-[#163B2D] shadow-sm transition hover:border-[#426B4F] hover:bg-[#F7F5EC]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Flora Atlas</span>
      </button>

      <article className="overflow-hidden rounded-[2rem] border border-[#C7D5C0] bg-white shadow-md">
        <div className="grid lg:grid-cols-12">
          {/* Left Botanical Plate */}
          <div className="relative flex flex-col justify-between bg-[#163B2D] lg:col-span-5">
            <div className="relative h-80 sm:h-[26rem] lg:h-full lg:min-h-[34rem]">
              <img
                src={species.image}
                alt={`${species.common_name} (${species.scientific_name})`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#163B2D]/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 text-[#F7F5EC]">
                <span className="inline-block rounded-full border border-[#C7D5C0]/40 bg-[#163B2D]/80 px-3 py-1 text-xs font-medium uppercase tracking-wider text-[#C7D5C0] backdrop-blur-sm">
                  Family: {species.family}
                </span>
                <p className="mt-2 text-[11px] text-[#C7D5C0]/90">
                  Image Credit: {species.image_credit}
                </p>
              </div>
            </div>
          </div>

          {/* Right Botanical Sheet */}
          <div className="space-y-7 p-6 sm:p-10 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C7D5C0]/60 pb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${getBadgeStyle(
                      species.conservation_badge
                    )}`}
                  >
                    {species.conservation_status}
                  </span>
                  <span className="rounded-full bg-[#F7F5EC] px-3 py-1 text-xs font-medium text-[#426B4F]">
                    {species.season_group} Bloomer
                  </span>
                </div>
                <h1 className="mt-3 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
                  {species.common_name}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <p className="font-editorial text-2xl italic text-[#92745B]">
                    {species.scientific_name}
                  </p>
                  <button
                    type="button"
                    onClick={() => pronounceFlowerName(species.common_name, species.scientific_name)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-3 py-1 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F] hover:bg-[#C7D5C0]/45"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#426B4F]" />
                    <span>Pronounce</span>
                  </button>
                </div>
                {SPECIES_PRONUNCIATIONS[species.species_id] && (
                  <p className="mt-1 font-mono text-[11px] text-[#426B4F]">
                    Phonetic: /{SPECIES_PRONUNCIATIONS[species.species_id]}/
                  </p>
                )}
                <p className="mt-1.5 text-xs text-[#163B2D]/70">
                  Also known as: {species.local_names.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onLocateOnMap(species.species_id)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#163B2D] px-4 py-2 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#DDA8A8]" />
                  <span>Locate on Geo Explorer</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAskFlora(`Tell me about ${species.common_name} (${species.scientific_name}).`)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#426B4F]/40 bg-[#F7F5EC] px-4 py-2 text-xs font-semibold text-[#163B2D] transition hover:bg-[#C7D5C0]/50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#426B4F]" />
                  <span>Ask Sharco</span>
                </button>
              </div>
            </div>

            <p className="text-base leading-relaxed text-[#163B2D]/88">{species.description}</p>

            {/* Key Metrics Strip */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#C7D5C0]/80 bg-[#F7F5EC] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                  <Mountain className="h-4 w-4" />
                  <span>Documented Elevation Range</span>
                </div>
                <p className="mt-1.5 font-mono text-lg font-semibold text-[#163B2D]">
                  {species.elevation_min_m.toLocaleString()} – {species.elevation_max_m.toLocaleString()} m
                </p>
                <div className="mt-3">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#C7D5C0]/50">
                    <div
                      className="h-full rounded-full bg-[#426B4F]"
                      style={{ marginLeft: `${elevMinPct}%`, width: `${elevWidthPct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-[#163B2D]/60">
                    <span>1,000 m</span>
                    <span>3,500 m</span>
                    <span>6,000 m</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#C7D5C0]/80 bg-[#F7F5EC] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                  <Calendar className="h-4 w-4" />
                  <span>Flowering Period</span>
                </div>
                <p className="mt-1.5 font-editorial text-2xl font-bold text-[#163B2D]">
                  {formatMonths(species.flowering_start_month, species.flowering_end_month)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#163B2D]/75">
                  {species.flowering_notes}
                </p>
              </div>
            </div>

            {/* 12-Month Strip */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                Monthly Flowering Phenology
              </p>
              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
                {MONTHS.map((m) => {
                  const isPeak = species.peak_months.includes(m.index);
                  const isExtended = species.extended_months.includes(m.index);
                  return (
                    <div
                      key={m.index}
                      className={`rounded-lg border px-1.5 py-2 text-center text-[11px] font-medium ${
                        isPeak
                          ? 'border-[#163B2D] bg-[#163B2D] text-[#F7F5EC]'
                          : isExtended
                          ? 'border-[#92745B]/50 bg-[#DDA8A8]/35 text-[#163B2D]'
                          : 'border-[#C7D5C0]/50 bg-[#F7F5EC] text-[#163B2D]/45'
                      }`}
                      title={
                        isPeak
                          ? `${m.name}: Peak flowering`
                          : isExtended
                          ? `${m.name}: Extended / elevation-dependent flowering`
                          : `${m.name}: Dormant / no primary bloom record`
                      }
                    >
                      {m.short}
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[#163B2D]/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#163B2D]" /> Primary / Peak Bloom
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#DDA8A8]/70 border border-[#92745B]/40" /> Extended / Altitude-dependent
                </span>
              </div>
            </div>

            {/* Characteristics, Habitat, Ecology */}
            <div className="grid gap-5 border-t border-[#C7D5C0]/60 pt-5 sm:grid-cols-2">
              <div>
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                  <Leaf className="h-4 w-4" />
                  <span>Physical Characteristics</span>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#163B2D]/85">
                  {species.characteristics}
                </p>
              </div>
              <div>
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                  <Mountain className="h-4 w-4" />
                  <span>Habitat &amp; Ecological Role</span>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#163B2D]/85">
                  <strong className="font-semibold text-[#163B2D]">Habitat:</strong> {species.habitat}{' '}
                  <strong className="font-semibold text-[#163B2D]">Ecology:</strong>{' '}
                  {species.ecological_importance}
                </p>
              </div>
            </div>

            {/* Regions & Conservation Note */}
            <div className="space-y-4 rounded-2xl border border-[#C7D5C0]/70 bg-[#F7F5EC]/75 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                  Documented Himalayan Regions
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {species.regions.map((r) => (
                    <span
                      key={r}
                      className="rounded-full border border-[#C7D5C0] bg-white px-3 py-1 text-xs font-medium text-[#163B2D]"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t border-[#C7D5C0]/60 pt-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#92745B]" />
                <p className="text-xs leading-relaxed text-[#163B2D]/80">
                  <strong className="font-semibold text-[#163B2D]">Conservation Verification:</strong>{' '}
                  {species.conservation_verified_note}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[#C7D5C0]/60 pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#426B4F]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Verified Sources:</span>
                </span>
                {species.sources.map((src) => (
                  <a
                    key={src.label}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#C7D5C0] bg-white px-3 py-1 text-xs font-medium text-[#163B2D] transition hover:border-[#426B4F] hover:text-[#426B4F]"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function FloraAtlas({ selectedSpecies, onSelectSpecies, onLocateOnMap, onAskFlora }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [familyFilter, setFamilyFilter] = useState('All');
  const [seasonFilter, setSeasonFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');

  const families = useMemo(
    () => ['All', ...Array.from(new Set(SPECIES_CATALOG.map((s) => s.family))).sort()],
    []
  );

  const seasons = ['All', 'Spring', 'Summer / Monsoon', 'Monsoon', 'Autumn'];

  const filteredSpecies = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = SPECIES_CATALOG.filter((sp) => {
      const matchesSearch =
        !q ||
        sp.common_name.toLowerCase().includes(q) ||
        sp.scientific_name.toLowerCase().includes(q) ||
        sp.family.toLowerCase().includes(q) ||
        sp.local_names.some((ln) => ln.toLowerCase().includes(q));

      const matchesFamily = familyFilter === 'All' || sp.family === familyFilter;
      const matchesSeason =
        seasonFilter === 'All' || sp.season_group.toLowerCase().includes(seasonFilter.toLowerCase());
      const matchesRegion = regionFilter === 'All' || sp.regions.includes(regionFilter);

      return matchesSearch && matchesFamily && matchesSeason && matchesRegion;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.common_name.localeCompare(b.common_name);
      if (sortBy === 'elev-desc') return b.elevation_max_m - a.elevation_max_m;
      if (sortBy === 'elev-asc') return a.elevation_min_m - b.elevation_min_m;
      if (sortBy === 'bloom-desc') {
        const durA = a.flowering_end_month - a.flowering_start_month;
        const durB = b.flowering_end_month - b.flowering_start_month;
        return durB - durA;
      }
      return 0;
    });
  }, [searchQuery, familyFilter, seasonFilter, regionFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setFamilyFilter('All');
    setSeasonFilter('All');
    setRegionFilter('All');
    setSortBy('name-asc');
  };

  if (selectedSpecies) {
    return (
      <SpeciesProfileView
        species={selectedSpecies}
        onBack={() => onSelectSpecies(null)}
        onLocateOnMap={onLocateOnMap}
        onAskFlora={onAskFlora}
      />
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
            Botanical Species Library
          </span>
          <h1 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
            Flora Atlas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#163B2D]/78 sm:text-base">
            Explore curated Himalayan flowering plants with verified scientific taxonomy, elevation
            ranges, seasonal bloom windows, and conservation assessments. Click any specimen card to
            open its complete botanical sheet.
          </p>
        </div>

        <div className="rounded-2xl border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs text-[#163B2D]">
          Showing <strong className="font-semibold text-[#163B2D]">{filteredSpecies.length}</strong> of{' '}
          <strong className="font-semibold text-[#163B2D]">{SPECIES_CATALOG.length}</strong> documented species
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mb-8 rounded-3xl border border-[#C7D5C0] bg-white/85 p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#426B4F]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search common name, scientific name, or family..."
              aria-label="Search Himalayan flora"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 py-2.5 pl-10 pr-4 text-sm text-[#163B2D] placeholder:text-[#163B2D]/45 focus:border-[#426B4F] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Family Filter */}
          <div>
            <select
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
              aria-label="Filter by botanical family"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            >
              {families.map((fam) => (
                <option key={fam} value={fam}>
                  {fam === 'All' ? 'All Families' : `Family: ${fam}`}
                </option>
              ))}
            </select>
          </div>

          {/* Season Filter */}
          <div>
            <select
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value)}
              aria-label="Filter by flowering season"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            >
              {seasons.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === 'All' ? 'All Flowering Seasons' : `Season: ${sec}`}
                </option>
              ))}
            </select>
          </div>

          {/* Region Filter */}
          <div>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter by geographical region"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            >
              <option value="All">All Himalayan Regions</option>
              {HIMALAYAN_REGIONS.map((reg) => (
                <option key={reg.id} value={reg.name}>
                  {reg.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort & Active Filter Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#C7D5C0]/50 pt-3.5">
          <div className="flex items-center gap-2 text-xs text-[#163B2D]/75">
            <Filter className="h-3.5 w-3.5 text-[#426B4F]" />
            <span>Sort specimens by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort species"
              className="rounded-lg border border-[#C7D5C0] bg-white px-2.5 py-1 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:outline-none"
            >
              <option value="name-asc">Common Name (A–Z)</option>
              <option value="elev-desc">Highest Altitude First</option>
              <option value="elev-asc">Lowest Altitude First</option>
              <option value="bloom-desc">Longest Flowering Window</option>
            </select>
          </div>

          {(searchQuery || familyFilter !== 'All' || seasonFilter !== 'All' || regionFilter !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D5C0] px-3 py-1 text-xs font-medium text-[#163B2D] transition hover:border-[#426B4F] hover:bg-[#F7F5EC]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Species Grid or Empty State */}
      {filteredSpecies.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#C7D5C0] bg-white/70 p-12 text-center">
          <p className="font-editorial text-2xl font-bold text-[#163B2D]">
            No Himalayan species match your current filters.
          </p>
          <p className="mt-2 text-sm text-[#163B2D]/70">
            Try clearing your search term or selecting a broader botanical family or region.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#163B2D] px-5 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#426B4F]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Show All {SPECIES_CATALOG.length} Species</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSpecies.map((sp) => (
            <button
              key={sp.species_id}
              type="button"
              onClick={() => onSelectSpecies(sp)}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#426B4F] hover:shadow-lg"
            >
              <div className="relative h-56 w-full overflow-hidden bg-[#163B2D]/10">
                <img
                  src={sp.image}
                  alt={`${sp.common_name} (${sp.scientific_name})`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#163B2D]/85 px-3 py-1 text-[11px] font-medium text-[#F7F5EC] backdrop-blur-sm">
                  {sp.family}
                </span>
                <span className="absolute bottom-3 right-3 rounded-full bg-[#F7F5EC]/95 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#163B2D] shadow-sm">
                  {sp.elevation_min_m.toLocaleString()}–{sp.elevation_max_m.toLocaleString()} m
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-editorial text-2xl font-bold text-[#163B2D] leading-tight">
                        {sp.common_name}
                      </h2>
                      <p className="mt-0.5 text-xs italic text-[#92745B]">{sp.scientific_name}</p>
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
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C7D5C0] bg-[#F7F5EC] text-[#163B2D] transition hover:border-[#426B4F] hover:bg-[#C7D5C0]/45"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#426B4F]" />
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#163B2D]/78">
                    {sp.description}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-[#C7D5C0]/60 pt-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#426B4F]">
                      {formatMonths(sp.flowering_start_month, sp.flowering_end_month)}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getBadgeStyle(
                        sp.conservation_badge
                      )}`}
                    >
                      {sp.conservation_badge}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#163B2D]/60">
                    {sp.regions.length} regions: {sp.regions.slice(0, 2).join(', ')}
                    {sp.regions.length > 2 ? ` +${sp.regions.length - 2}` : ''}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
