import React from 'react';
import { Calendar, MapPin, Mountain } from 'lucide-react';
import { MONTHS } from '../../data/floraData';

function formatMonthRange(start, end) {
  const s = MONTHS.find((m) => m.index === start)?.short || '';
  const e = MONTHS.find((m) => m.index === end)?.short || '';
  return `${s} – ${e}`;
}

export default function OccurrenceGalleryView({ records, onSelectSpeciesById }) {
  if (records.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#C7D5C0] bg-white p-12 text-center">
        <p className="font-editorial text-2xl font-bold text-[#163B2D]">
          No Multimedia Records Match Active Filters
        </p>
        <p className="mt-2 text-xs text-[#163B2D]/70">
          Clear or broaden one of the filters above to view specimen photographs.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[#163B2D]/75">
        <span>
          <strong>{records.length}</strong> occurrence entries with local botanical plates
        </span>
        <span>Click any specimen card to open its full taxonomic profile</span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {records.map((rec) => (
          <button
            key={rec.record_id}
            type="button"
            onClick={() => onSelectSpeciesById?.(rec.species_id)}
            className="group overflow-hidden rounded-2xl border border-[#C7D5C0] bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#426B4F] hover:shadow-md"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#163B2D]/10">
              <img
                src={rec.image}
                alt={`${rec.common_name} at ${rec.locality}`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute right-2 top-2 rounded-full bg-[#163B2D]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#F7F5EC]">
                {rec.elevation_m} m
              </span>
            </div>

            <div className="space-y-1 p-3">
              <p className="truncate text-xs font-semibold italic text-[#163B2D]">
                {rec.scientific_name}
              </p>
              <p className="truncate text-[11px] font-medium text-[#92745B]">{rec.common_name}</p>
              <p className="flex items-center gap-1 truncate text-[10px] text-[#163B2D]/75">
                <MapPin className="h-3 w-3 shrink-0 text-[#426B4F]" />
                <span>{rec.region}</span>
              </p>
              <div className="flex items-center justify-between pt-1 text-[10px] text-[#163B2D]/65">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-[#426B4F]" />
                  {formatMonthRange(rec.flowering_start_month, rec.flowering_end_month)}
                </span>
                <span className="inline-flex items-center gap-0.5 font-mono">
                  <Mountain className="h-3 w-3" />
                  {rec.record_id}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
