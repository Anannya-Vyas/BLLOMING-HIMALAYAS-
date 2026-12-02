import React, { useMemo } from 'react';
import { Download, FileJson, FileSpreadsheet, Info } from 'lucide-react';
import { recordsToCsv } from '../../utils/analytics';

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function DatasetDownloadView({ records }) {
  const csvContent = useMemo(() => recordsToCsv(records), [records]);
  const jsonContent = useMemo(() => JSON.stringify(records, null, 2), [records]);

  const previewLines = useMemo(() => csvContent.split('\n').slice(0, 7).join('\n'), [csvContent]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
              Reproducible Data Export
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#163B2D]">
              Download Filtered Occurrence Dataset
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#163B2D]/78">
              Export the exact <strong>{records.length}</strong> record(s) currently selected by
              your active filters as a clean CSV (ready for Pandas <code className="rounded bg-[#F7F5EC] px-1 font-mono text-xs">pd.read_csv()</code> or
              Excel) or structured JSON.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={records.length === 0}
              onClick={() =>
                triggerDownload(csvContent, 'blooming_himalayas_filtered.csv', 'text/csv;charset=utf-8;')
              }
              className="inline-flex items-center gap-2 rounded-full bg-[#163B2D] px-5 py-3 text-xs font-semibold text-[#F7F5EC] shadow-sm transition hover:bg-[#426B4F] disabled:opacity-40"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#C7D5C0]" />
              <span>Download CSV ({records.length} rows)</span>
              <Download className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={records.length === 0}
              onClick={() =>
                triggerDownload(jsonContent, 'blooming_himalayas_filtered.json', 'application/json')
              }
              className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-5 py-3 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F] disabled:opacity-40"
            >
              <FileJson className="h-4 w-4 text-[#92745B]" />
              <span>Download JSON</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#92745B]/35 bg-[#92745B]/10 px-4 py-3 text-xs text-[#163B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#92745B]" />
          <p>
            Every exported row preserves <code className="font-mono">source</code> and{' '}
            <code className="font-mono">data_quality</code> columns so illustrative locality
            coordinates remain transparently separated from verified botanical reference metadata.
          </p>
        </div>

        {/* Live CSV Preview */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
            Live CSV Output Preview (First 6 Rows)
          </p>
          <pre className="overflow-x-auto rounded-2xl border border-[#C7D5C0] bg-[#163B2D] p-4 font-mono text-[11px] leading-relaxed text-[#F7F5EC]">
            {previewLines}
          </pre>
        </div>
      </div>
    </div>
  );
}
