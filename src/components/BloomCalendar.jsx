import React, { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Info, Mountain, Volume2 } from 'lucide-react';
import { MONTHS, SPECIES_CATALOG } from '../data/floraData';
import { pronounceFlowerName } from '../utils/speech';

export default function BloomCalendar({ onSelectSpecies }) {
  // Default to July (peak Himalayan monsoon bloom)
  const [selectedMonth, setSelectedMonth] = useState(7);

  const monthObj = MONTHS.find((m) => m.index === selectedMonth) || MONTHS[6];

  const monthResults = useMemo(() => {
    const peak = SPECIES_CATALOG.filter((s) => s.peak_months.includes(selectedMonth));
    const extended = SPECIES_CATALOG.filter(
      (s) => !s.peak_months.includes(selectedMonth) && s.extended_months.includes(selectedMonth)
    );
    return { peak, extended };
  }, [selectedMonth]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
            Seasonal Flowering Explorer
          </span>
          <h1 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
            Bloom Calendar
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#163B2D]/78 sm:text-base">
            Select any month from January to December to inspect verified primary flowering periods
            and elevation-dependent extended blooms across Himalayan flora.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs text-[#163B2D]">
          <CalendarDays className="h-4 w-4 text-[#426B4F]" />
          <span>
            Peak Monsoon Month: <strong>July</strong> (6 species in primary bloom)
          </span>
        </div>
      </div>

      {/* 12-Month Selector Timeline */}
      <div className="mb-8 rounded-3xl border border-[#C7D5C0] bg-white p-5 shadow-sm">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {MONTHS.map((m) => {
            const peakCount = SPECIES_CATALOG.filter((s) => s.peak_months.includes(m.index)).length;
            const extCount = SPECIES_CATALOG.filter(
              (s) => !s.peak_months.includes(m.index) && s.extended_months.includes(m.index)
            ).length;
            const total = peakCount + extCount;
            const isSelected = selectedMonth === m.index;

            return (
              <button
                key={m.index}
                type="button"
                onClick={() => setSelectedMonth(m.index)}
                className={`flex flex-col items-center rounded-2xl border px-2 py-3 transition ${
                  isSelected
                    ? 'border-[#163B2D] bg-[#163B2D] text-[#F7F5EC] shadow-md'
                    : 'border-[#C7D5C0]/70 bg-[#F7F5EC]/70 text-[#163B2D] hover:border-[#426B4F] hover:bg-white'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider">{m.short}</span>
                <span
                  className={`mt-1.5 font-mono text-lg font-bold ${
                    isSelected ? 'text-[#DDA8A8]' : total > 0 ? 'text-[#426B4F]' : 'text-[#163B2D]/35'
                  }`}
                >
                  {total}
                </span>
                <span
                  className={`text-[10px] ${
                    isSelected ? 'text-[#C7D5C0]' : 'text-[#163B2D]/60'
                  }`}
                >
                  {total === 1 ? 'species' : 'species'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Month Breakdown */}
      <div className="mb-12 rounded-3xl border border-[#C7D5C0] bg-white/90 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C7D5C0]/60 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
              {monthObj.season}
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#163B2D]">
              {monthObj.name} Flowering Records
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#163B2D] px-3 py-1 font-medium text-[#F7F5EC]">
              Peak Bloom: {monthResults.peak.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDA8A8]/40 px-3 py-1 font-medium text-[#163B2D]">
              Extended / Altitudinal: {monthResults.extended.length}
            </span>
          </div>
        </div>

        {monthResults.peak.length === 0 && monthResults.extended.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-editorial text-2xl font-bold text-[#163B2D]">
              Winter Dormancy in {monthObj.name}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#163B2D]/70">
              None of the 8 reference Himalayan species in our curated atlas have primary or
              extended flowering records during {monthObj.name}. Select March through October to
              explore active blooms.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {monthResults.peak.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                  Primary / Peak Flowering Species
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {monthResults.peak.map((sp) => (
                    <button
                      key={sp.species_id}
                      type="button"
                      onClick={() => onSelectSpecies(sp)}
                      className="group flex items-center gap-4 rounded-2xl border border-[#C7D5C0] bg-[#F7F5EC]/60 p-3 text-left transition hover:border-[#426B4F] hover:bg-white hover:shadow-sm"
                    >
                      <img
                        src={sp.image}
                        alt={sp.common_name}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-editorial text-xl font-bold text-[#163B2D] truncate">
                            {sp.common_name}
                          </h4>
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
                            aria-label={`Pronounce ${sp.common_name}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C7D5C0] bg-white text-[#426B4F] hover:border-[#426B4F]"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="text-xs italic text-[#92745B] truncate">
                          {sp.scientific_name}
                        </p>
                        <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-[#426B4F]">
                          <Mountain className="h-3 w-3" />
                          {sp.elevation_min_m.toLocaleString()}–{sp.elevation_max_m.toLocaleString()} m
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#163B2D] group-hover:text-[#426B4F]">
                          Open Profile <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {monthResults.extended.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#92745B]">
                  Extended / Elevation-Dependent Bloom (Verified Notes)
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {monthResults.extended.map((sp) => (
                    <button
                      key={sp.species_id}
                      type="button"
                      onClick={() => onSelectSpecies(sp)}
                      className="group flex items-center gap-4 rounded-2xl border border-[#DDA8A8]/70 bg-[#DDA8A8]/12 p-3 text-left transition hover:border-[#92745B] hover:bg-white"
                    >
                      <img
                        src={sp.image}
                        alt={sp.common_name}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-editorial text-xl font-bold text-[#163B2D] truncate">
                            {sp.common_name}
                          </h4>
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
                            aria-label={`Pronounce ${sp.common_name}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C7D5C0] bg-white text-[#426B4F] hover:border-[#426B4F]"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="text-xs italic text-[#92745B] truncate">
                          {sp.scientific_name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#163B2D]/75 line-clamp-2">
                          {sp.flowering_notes}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Annual Phenology Matrix */}
      <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
              Annual Species Comparison
            </span>
            <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
              12-Month Himalayan Phenology Matrix
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#163B2D]/75">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-[#163B2D]" /> Verified Peak Bloom
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-[#DDA8A8]/75 border border-[#92745B]/40" />{' '}
              Extended / Altitudinal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-[#F7F5EC] border border-[#C7D5C0]" /> No
              Flowering Record
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1.5 text-left text-xs">
            <thead>
              <tr>
                <th className="py-2 pr-3 font-semibold text-[#163B2D]">Species</th>
                {MONTHS.map((m) => (
                  <th
                    key={m.index}
                    className={`px-1.5 py-2 text-center font-semibold ${
                      m.index === selectedMonth ? 'text-[#163B2D] underline' : 'text-[#426B4F]'
                    }`}
                  >
                    {m.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SPECIES_CATALOG.map((sp) => (
                <tr key={sp.species_id}>
                  <td className="whitespace-nowrap py-1.5 pr-3">
                    <button
                      type="button"
                      onClick={() => onSelectSpecies(sp)}
                      className="text-left font-semibold text-[#163B2D] hover:text-[#426B4F] hover:underline"
                    >
                      {sp.common_name}
                    </button>
                  </td>
                  {MONTHS.map((m) => {
                    const isPeak = sp.peak_months.includes(m.index);
                    const isExt = sp.extended_months.includes(m.index);
                    return (
                      <td
                        key={m.index}
                        onClick={() => setSelectedMonth(m.index)}
                        title={`${sp.common_name} — ${m.name}: ${
                          isPeak ? 'Peak Bloom' : isExt ? 'Extended Bloom' : 'No bloom record'
                        }`}
                        className={`cursor-pointer rounded-md py-2 text-center transition ${
                          isPeak
                            ? 'bg-[#163B2D] text-[#F7F5EC]'
                            : isExt
                            ? 'bg-[#DDA8A8]/65 text-[#163B2D]'
                            : 'bg-[#F7F5EC] text-transparent'
                        }`}
                      >
                        {isPeak ? '●' : isExt ? '◐' : '·'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-start gap-2 text-[11px] text-[#163B2D]/70">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#426B4F]" />
          <p>
            Blank ivory cells indicate dormant winter/pre-flowering periods or absence of primary
            flowering records—never extrapolated bloom claims.
          </p>
        </div>
      </div>
    </section>
  );
}
