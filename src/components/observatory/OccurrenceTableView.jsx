import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { MONTHS } from '../../data/floraData';

const PAGE_SIZE = 10;

function formatMonthRange(start, end) {
  const s = MONTHS.find((m) => m.index === start)?.short || '';
  const e = MONTHS.find((m) => m.index === end)?.short || '';
  return `${s} – ${e}`;
}

export default function OccurrenceTableView({ records, onSelectSpeciesById }) {
  const [sortField, setSortField] = useState('scientific_name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const sortedRecords = useMemo(() => {
    const copy = [...records];
    copy.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      let cmp = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA || '').localeCompare(String(valB || ''));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [records, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = sortedRecords.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (field) => {
    setPage(1);
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 opacity-45" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#163B2D]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#163B2D]" />
    );
  };

  if (records.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#C7D5C0] bg-white p-12 text-center">
        <p className="font-editorial text-2xl font-bold text-[#163B2D]">
          No Occurrence Records Match Active Filters
        </p>
        <p className="mt-2 text-xs text-[#163B2D]/70">
          Adjust or reset your filter pills above to inspect records in the structured table.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C7D5C0]/60 bg-[#F7F5EC] px-5 py-3 text-xs text-[#163B2D]/80">
        <span>
          <strong>{records.length}</strong> verified GBIF occurrence records (click column headers to
          sort)
        </span>
        <span className="font-mono text-[11px] text-[#426B4F]">
          Page {safePage} of {totalPages}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#C7D5C0] bg-white text-[#426B4F]">
              <th className="px-4 py-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('scientific_name')}
                  className="inline-flex items-center gap-1.5 hover:text-[#163B2D]"
                >
                  <span>Scientific Name</span>
                  {renderSortIcon('scientific_name')}
                </button>
              </th>
              <th className="px-4 py-3 font-semibold">Multimedia</th>
              <th className="px-4 py-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('family')}
                  className="inline-flex items-center gap-1.5 hover:text-[#163B2D]"
                >
                  <span>Family</span>
                  {renderSortIcon('family')}
                </button>
              </th>
              <th className="px-4 py-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('region')}
                  className="inline-flex items-center gap-1.5 hover:text-[#163B2D]"
                >
                  <span>Region &amp; Locality</span>
                  {renderSortIcon('region')}
                </button>
              </th>
              <th className="px-4 py-3 font-semibold">Coordinates</th>
              <th className="px-4 py-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('elevation_m')}
                  className="inline-flex items-center gap-1.5 hover:text-[#163B2D]"
                >
                  <span>Elevation</span>
                  {renderSortIcon('elevation_m')}
                </button>
              </th>
              <th className="px-4 py-3 font-semibold">Flowering</th>
              <th className="px-4 py-3 font-semibold">Record Quality</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C7D5C0]/45">
            {pageRows.map((rec) => (
              <tr key={rec.record_id} className="transition hover:bg-[#F7F5EC]/70">
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onSelectSpeciesById?.(rec.species_id)}
                    className="group text-left"
                  >
                    <span className="inline-flex items-center gap-1 font-semibold italic text-[#163B2D] group-hover:text-[#426B4F] group-hover:underline">
                      {rec.scientific_name}
                      <ExternalLink className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                    </span>
                    <span className="block text-[11px] text-[#92745B]">{rec.common_name}</span>
                  </button>
                </td>
                <td className="px-4 py-2.5">
                  {rec.image && (
                    <img
                      src={rec.image}
                      alt={rec.common_name}
                      className="h-12 w-16 rounded-lg border border-[#C7D5C0] object-cover"
                    />
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-[#163B2D]">{rec.family}</td>
                <td className="px-4 py-3">
                  <span className="block font-semibold text-[#163B2D]">{rec.region}</span>
                  <span className="block text-[11px] text-[#163B2D]/70">
                    {rec.locality.replace(' (Illustrative Locality)', '')}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#163B2D]/85">
                  {rec.latitude.toFixed(2)}° N, {rec.longitude.toFixed(2)}° E
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-[#163B2D]">
                  {rec.elevation_m.toLocaleString()} m
                </td>
                <td className="px-4 py-3 text-[#426B4F] font-medium">
                  {formatMonthRange(rec.flowering_start_month, rec.flowering_end_month)}
                </td>
                <td className="px-4 py-3">
                  {rec.gbif_url ? (
                    <a
                      href={rec.gbif_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#C7D5C0]/55 px-2.5 py-0.5 text-[10px] font-semibold text-[#163B2D] hover:bg-[#426B4F] hover:text-white"
                    >
                      <span>GBIF #{rec.gbifID}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  ) : (
                    <span className="inline-block rounded-full bg-[#92745B]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#5c4532]">
                      {rec.data_quality}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#C7D5C0]/60 bg-[#F7F5EC] px-5 py-3 text-xs">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-full border border-[#C7D5C0] bg-white px-3 py-1.5 font-medium text-[#163B2D] disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </button>
          <span className="text-[#163B2D]/75">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, sortedRecords.length)} of {sortedRecords.length}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-full border border-[#C7D5C0] bg-white px-3 py-1.5 font-medium text-[#163B2D] disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
