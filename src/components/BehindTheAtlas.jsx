import React from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  Filter,
  Layers,
  MapPin,
  Table2,
} from 'lucide-react';
import { OBSERVATION_RECORDS } from '../data/floraData';
import MindsBehindAtlas from './MindsBehindAtlas';

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'Data Collection',
    module: 'Module 1 · Data Fundamentals',
    icon: Database,
    desc: 'Compiled curated taxonomic profiles from India Flora Online, Plants of the World Online (POWO), Botanical Survey of India (BSI), and GBIF backbone references alongside named regional localities.',
  },
  {
    step: '02',
    title: 'Data Preprocessing',
    module: 'Module 1 · Cleaning & Normalization',
    icon: Filter,
    desc: 'Standardized scientific binomials, normalized botanical families and state/UT names, encoded null-safe fields, and tagged every point with explicit data_quality provenance.',
  },
  {
    step: '03',
    title: 'Data Manipulation',
    module: 'Module 2 · Pandas Concepts',
    icon: Table2,
    desc: 'Applied filtering, sorting, multi-key grouping (groupby region & botanical family), and 2D pivot-table aggregation (Elevation Band × Himalayan Region density matrix).',
  },
  {
    step: '04',
    title: 'Numerical Analysis',
    module: 'Module 3 · NumPy Statistics',
    icon: Calculator,
    desc: 'Computed live vector summaries on elevation arrays—minimum, maximum, arithmetic mean, median, and population standard deviation (σ)—recalculating dynamically per filter.',
  },
  {
    step: '05',
    title: 'Data Visualization',
    module: 'Module 4 · Charts & Heatmaps',
    icon: BarChart3,
    desc: 'Rendered interactive Recharts bar charts, stacked phenological timelines, elevation scatter plots, taxonomic donut charts, and color-scaled density heatmaps.',
  },
  {
    step: '06',
    title: 'Interactive Analytics',
    module: 'Module 5 · Geospatial & Dashboard',
    icon: MapPin,
    desc: 'Integrated Leaflet spatial mapping, synchronized cross-filters, dynamic insight generation, and FLORA—a modular botanical assistant backed by verified local records.',
  },
];

const SCHEMA_FIELDS = [
  'species_id',
  'common_name',
  'scientific_name',
  'family',
  'region',
  'latitude',
  'longitude',
  'elevation_m',
  'flowering_start_month',
  'flowering_end_month',
  'habitat',
  'conservation_status',
  'source',
  'data_quality',
];

const REFERENCE_PORTALS = [
  { name: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
  { name: 'India Flora Online (IISc)', url: 'https://indiaflora-ces.iisc.ac.in/' },
  { name: 'GBIF Biodiversity Backbone', url: 'https://www.gbif.org/' },
  { name: 'Botanical Survey of India (BSI)', url: 'https://bsi.gov.in/' },
  { name: 'India Biodiversity Portal', url: 'https://indiabiodiversity.org/' },
];

export default function BehindTheAtlas({ onNavigate }) {
  const sampleRows = OBSERVATION_RECORDS.slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
            B.Tech Computer Science · Data Analytics &amp; Visualization
          </span>
          <h1 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
            Behind the Atlas
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#163B2D]/78 sm:text-base">
            How Blooming Himalayas translates core Data Science concepts—collection, cleaning,
            Pandas-style grouping, NumPy numerical summaries, interactive charts, and Leaflet
            mapping—into a cohesive biodiversity information system.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('observatory')}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#163B2D] px-5 py-2.5 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
        >
          <span>Launch Data Observatory</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Workflow Diagram */}
      <div className="rounded-3xl border border-[#C7D5C0] bg-[#163B2D] p-6 text-[#F7F5EC] shadow-md sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C7D5C0]">
          End-to-End Analytics Pipeline
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {[
            'RAW DATA',
            'DATA CLEANING',
            'DATA PROCESSING',
            'ANALYSIS',
            'VISUALIZATION',
            'INSIGHTS',
          ].map((node, idx, arr) => (
            <React.Fragment key={node}>
              <div className="rounded-2xl border border-[#C7D5C0]/30 bg-white/10 px-4 py-2.5 text-center font-mono text-xs font-semibold tracking-wider text-[#F7F5EC]">
                {node}
              </div>
              {idx < arr.length - 1 && (
                <ArrowRight className="hidden h-4 w-4 text-[#DDA8A8] sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 6 Pipeline Stages */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PIPELINE_STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.step}
              className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7F5EC] text-[#163B2D] border border-[#C7D5C0]">
                  <Icon className="h-5 w-5 text-[#426B4F]" />
                </span>
                <span className="font-mono text-xs font-bold text-[#92745B]">
                  STAGE {stage.step}
                </span>
              </div>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                {stage.module}
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-bold text-[#163B2D]">
                {stage.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#163B2D]/80">{stage.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Dataset Schema & Sample Preview */}
      <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-3 border-b border-[#C7D5C0]/60 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
              <Layers className="h-3.5 w-3.5" /> Structured Dataset Schema
            </span>
            <h2 className="mt-1 font-editorial text-2xl font-bold text-[#163B2D]">
              Standardized Record Structure &amp; Sample Rows
            </h2>
          </div>
          <span className="font-mono text-xs text-[#163B2D]/70">
            Total cleaned records: {OBSERVATION_RECORDS.length} (from 323 raw GBIF API rows)
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SCHEMA_FIELDS.map((field) => (
            <code
              key={field}
              className="rounded-lg border border-[#C7D5C0] bg-[#F7F5EC] px-2.5 py-1 font-mono text-[11px] text-[#163B2D]"
            >
              {field}
            </code>
          ))}
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#C7D5C0] text-[#426B4F]">
                <th className="py-2 pr-4 font-semibold">species_id</th>
                <th className="py-2 pr-4 font-semibold">scientific_name</th>
                <th className="py-2 pr-4 font-semibold">region</th>
                <th className="py-2 pr-4 font-semibold">elevation_m</th>
                <th className="py-2 pr-4 font-semibold">lat, lon</th>
                <th className="py-2 font-semibold">data_quality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7D5C0]/40">
              {sampleRows.map((row) => (
                <tr key={row.record_id} className="text-[#163B2D]/85">
                  <td className="py-2.5 pr-4 font-mono text-[11px]">{row.species_id}</td>
                  <td className="py-2.5 pr-4 italic">{row.scientific_name}</td>
                  <td className="py-2.5 pr-4">{row.region}</td>
                  <td className="py-2.5 pr-4 font-mono">{row.elevation_m}</td>
                  <td className="py-2.5 pr-4 font-mono text-[11px]">
                    {row.latitude}, {row.longitude}
                  </td>
                  <td className="py-2.5">
                    <span className="rounded-full bg-[#92745B]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#5c4532]">
                      {row.data_quality}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reference Portals & Academic Downloads */}
      <div className="rounded-3xl border border-[#C7D5C0] bg-[#F7F5EC] p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="flex items-center gap-2 font-editorial text-2xl font-bold text-[#163B2D]">
            <FileCode2 className="h-5 w-5 text-[#426B4F]" />
            <span>Download Python Lab Notebook (.ipynb) &amp; Datasets</span>
          </h2>
          <p className="mt-1 text-xs text-[#163B2D]/75">
            Download the executable Jupyter Notebook covering CO1–CO5 (Pandas, NumPy, Matplotlib,
            Seaborn, Regression, Correlation Heatmap, PCA, Plotly, and Geographic Mapping) along
            with the exact CSV datasets used in this platform:
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="/downloads/blooming_himalayas_analysis.ipynb"
              download="blooming_himalayas_analysis.ipynb"
              className="inline-flex items-center gap-2 rounded-full bg-[#163B2D] px-5 py-2.5 text-xs font-semibold text-[#F7F5EC] shadow-xs transition hover:bg-[#426B4F]"
            >
              <FileCode2 className="h-4 w-4 text-[#DDA8A8]" />
              <span>Download Jupyter Notebook (.ipynb)</span>
              <Download className="h-3.5 w-3.5" />
            </a>
            <a
              href="/downloads/himalayan_flora_observations.csv"
              download="himalayan_flora_observations.csv"
              className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#426B4F]" />
              <span>Cleaned GBIF CSV (201 rows)</span>
              <Download className="h-3.5 w-3.5" />
            </a>
            <a
              href="/downloads/gbif_himalayan_raw.csv"
              download="gbif_himalayan_raw.csv"
              className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#C26D6D]" />
              <span>Raw GBIF API CSV (323 rows)</span>
              <Download className="h-3.5 w-3.5" />
            </a>
            <a
              href="/downloads/himalayan_species_profiles.csv"
              download="himalayan_species_profiles.csv"
              className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#92745B]" />
              <span>Species Reference CSV (8 species)</span>
              <Download className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="border-t border-[#C7D5C0]/70 pt-5">
          <h2 className="flex items-center gap-2 font-editorial text-2xl font-bold text-[#163B2D]">
            <BookOpen className="h-5 w-5 text-[#426B4F]" />
            <span>Credible Botanical &amp; Biodiversity Sources</span>
          </h2>
          <p className="mt-1 text-xs text-[#163B2D]/75">
            Species taxonomy, elevation bands, flowering months, and conservation notes cross-checked
            against authoritative flora references:
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {REFERENCE_PORTALS.map((portal) => (
              <a
                key={portal.name}
                href={portal.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D5C0] bg-white px-4 py-2 text-xs font-semibold text-[#163B2D] transition hover:border-[#426B4F] hover:text-[#426B4F]"
              >
                <span>{portal.name}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* THE MINDS BEHIND THE ATLAS */}
      <div className="border-t border-[#C7D5C0] pt-12">
        <MindsBehindAtlas />
      </div>
    </section>
  );
}
