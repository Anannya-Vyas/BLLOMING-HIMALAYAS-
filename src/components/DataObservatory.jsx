import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  BarChart3,
  Download,
  Image as ImageIcon,
  Info,
  Map as MapIcon,
  Network,
  RotateCcw,
  Sparkles,
  Table2,
} from 'lucide-react';
import { HIMALAYAN_REGIONS, MONTHS, SPECIES_CATALOG } from '../data/floraData';
import { computeFloraAnalytics, ELEVATION_BANDS } from '../utils/analytics';
import OccurrenceTableView from './observatory/OccurrenceTableView';
import OccurrenceGalleryView from './observatory/OccurrenceGalleryView';
import OccurrenceMapView from './observatory/OccurrenceMapView';
import RelatedNetworkView from './observatory/RelatedNetworkView';
import DatasetDownloadView from './observatory/DatasetDownloadView';

const BOTANICAL_PALETTE = [
  '#163B2D',
  '#426B4F',
  '#92745B',
  '#C26D6D',
  '#7D9B76',
  '#B69B7D',
  '#567C6D',
];

const WORKSPACE_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'table', label: 'Table', icon: Table2 },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'map', label: 'Map', icon: MapIcon },
  { id: 'related', label: 'Related', icon: Network },
  { id: 'download', label: 'Download', icon: Download },
];

function CustomTooltipBox({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC] px-3.5 py-2.5 text-xs text-[#163B2D] shadow-lg">
      {label && <p className="mb-1 font-semibold text-[#163B2D]">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color || entry.fill || '#163B2D' }}
          />
          <span>
            {entry.name}: <strong className="font-mono">{entry.value}</strong>
          </span>
        </p>
      ))}
    </div>
  );
}

function ScatterTooltipBox({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;
  return (
    <div className="max-w-xs rounded-xl border border-[#C7D5C0] bg-[#F7F5EC] px-3.5 py-2.5 text-xs text-[#163B2D] shadow-lg">
      <p className="font-editorial text-base font-bold text-[#163B2D]">{pt.species}</p>
      <p className="italic text-[#92745B]">{pt.scientific_name}</p>
      <div className="mt-1.5 space-y-0.5 text-[11px]">
        <p>
          Family: <strong>{pt.family}</strong>
        </p>
        <p>
          Region: <strong>{pt.region}</strong>
        </p>
        <p>
          Elevation: <strong className="font-mono">{pt.elevation_m.toLocaleString()} m</strong>
        </p>
        <p>
          Bloom Window: <strong className="font-mono">{pt.bloomDurationMonths} months</strong>
        </p>
      </div>
    </div>
  );
}

function heatCellStyle(count) {
  if (count === 0) return 'bg-[#F7F5EC] text-[#163B2D]/35';
  if (count === 1) return 'bg-[#C7D5C0]/45 text-[#163B2D] font-semibold';
  if (count === 2) return 'bg-[#426B4F]/75 text-[#F7F5EC] font-semibold';
  return 'bg-[#163B2D] text-[#F7F5EC] font-bold';
}

export default function DataObservatory({ onSelectSpeciesById }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [familyFilter, setFamilyFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState('All');
  const [conservationFilter, setConservationFilter] = useState('All');
  const [elevationBandFilter, setElevationBandFilter] = useState('All');

  const families = useMemo(
    () => ['All', ...Array.from(new Set(SPECIES_CATALOG.map((s) => s.family))).sort()],
    []
  );

  const conservationBadges = useMemo(
    () => ['All', ...Array.from(new Set(SPECIES_CATALOG.map((s) => s.conservation_badge)))],
    []
  );

  const analytics = useMemo(
    () =>
      computeFloraAnalytics({
        speciesFilter,
        regionFilter,
        familyFilter,
        monthFilter,
        conservationFilter,
        elevationBandFilter,
      }),
    [speciesFilter, regionFilter, familyFilter, monthFilter, conservationFilter, elevationBandFilter]
  );

  const resetFilters = () => {
    setSpeciesFilter('All');
    setRegionFilter('All');
    setFamilyFilter('All');
    setMonthFilter('All');
    setConservationFilter('All');
    setElevationBandFilter('All');
  };

  const hasActiveFilter =
    speciesFilter !== 'All' ||
    regionFilter !== 'All' ||
    familyFilter !== 'All' ||
    monthFilter !== 'All' ||
    conservationFilter !== 'All' ||
    elevationBandFilter !== 'All';

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
            Occurrences &amp; Interactive Data Analytics
          </span>
          <h1 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
            Data Observatory
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#163B2D]/78 sm:text-base">
            Switch seamlessly across analytics charts, structured occurrence tables, photographic
            galleries, spatial density maps, taxonomic network clusters, and CSV/JSON exports—all
            driven by one synchronized filter bar.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs text-[#163B2D]">
          <BarChart3 className="h-4 w-4 text-[#426B4F]" />
          <span>
            Active sample: <strong>{analytics.stats.totalRecords}</strong> verified GBIF records ·{' '}
            <strong>{analytics.stats.uniqueSpecies}</strong> species
          </span>
        </div>
      </div>

      {/* Pl@ntNet-Inspired Sub-Navigation Tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5 border-b border-[#C7D5C0] pb-3">
        {WORKSPACE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-[#163B2D] text-[#F7F5EC] shadow-xs'
                  : 'border border-transparent bg-white/75 text-[#163B2D]/80 hover:border-[#C7D5C0] hover:bg-white hover:text-[#163B2D]'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#DDA8A8]' : 'text-[#426B4F]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Unified Filter Pill Bar (Synchronized Across All 6 Views) */}
      <div className="mb-6 rounded-3xl border border-[#C7D5C0] bg-white/90 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Scientific Name */}
          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            aria-label="Filter by scientific name"
            className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/75 px-3 py-2 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
          >
            <option value="All">Scientific name: All</option>
            {SPECIES_CATALOG.map((sp) => (
              <option key={sp.species_id} value={sp.species_id}>
                {sp.scientific_name} ({sp.common_name})
              </option>
            ))}
          </select>

          {/* Region */}
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            aria-label="Filter by Himalayan region"
            className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/75 px-3 py-2 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
          >
            <option value="All">Region: All 5 States/UTs</option>
            {HIMALAYAN_REGIONS.map((reg) => (
              <option key={reg.id} value={reg.name}>
                {reg.name}
              </option>
            ))}
          </select>

          {/* Family */}
          <select
            value={familyFilter}
            onChange={(e) => setFamilyFilter(e.target.value)}
            aria-label="Filter by botanical family"
            className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/75 px-3 py-2 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
          >
            {families.map((fam) => (
              <option key={fam} value={fam}>
                {fam === 'All' ? 'Family: All' : `Family: ${fam}`}
              </option>
            ))}
          </select>

          {/* Flowering Month */}
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter by flowering month"
            className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/75 px-3 py-2 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
          >
            <option value="All">Month: All Year</option>
            {MONTHS.map((m) => (
              <option key={m.index} value={String(m.index)}>
                Blooms in {m.name}
              </option>
            ))}
          </select>

          {/* Conservation Status */}
          <select
            value={conservationFilter}
            onChange={(e) => setConservationFilter(e.target.value)}
            aria-label="Filter by conservation status"
            className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/75 px-3 py-2 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
          >
            {conservationBadges.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'Conservation: All' : b}
              </option>
            ))}
          </select>

          {/* Elevation Band */}
          <select
            value={elevationBandFilter}
            onChange={(e) => setElevationBandFilter(e.target.value)}
            aria-label="Filter by elevation band"
            className="rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/75 px-3 py-2 text-xs font-medium text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
          >
            {ELEVATION_BANDS.map((band) => (
              <option key={band.id} value={band.id}>
                {band.label}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#163B2D] px-3.5 py-2 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Transparency Banner */}
      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#92745B]/35 bg-[#92745B]/10 px-4 py-3 text-xs leading-relaxed text-[#163B2D]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#92745B]" />
        <p>
          <strong className="font-semibold">Dataset Provenance:</strong> Charts, tables, spatial
          density clusters, and network links are computed live from{' '}
          <strong>201 verified Indian Himalayan GBIF occurrence records</strong> (filtered &amp;
          cleaned from 323 raw GBIF API records, with missing elevations enriched via Open-Meteo
          Copernicus 90m DEM), paired with verified botanical flowering ranges.
        </p>
      </div>

      {/* VIEW 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <>
          {/* NumPy-style Numerical Summary Strip */}
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Records (n)', value: analytics.stats.totalRecords },
              { label: 'Unique Species', value: analytics.stats.uniqueSpecies },
              { label: 'Mean Elevation', value: `${analytics.stats.elevMean.toLocaleString()} m` },
              { label: 'Median Elevation', value: `${analytics.stats.elevMedian.toLocaleString()} m` },
              {
                label: 'Elevation Range',
                value:
                  analytics.stats.totalRecords > 0
                    ? `${analytics.stats.elevMin.toLocaleString()}–${analytics.stats.elevMax.toLocaleString()} m`
                    : '0 m',
              },
              { label: 'Std. Dev (σ)', value: `±${analytics.stats.elevStd.toLocaleString()} m` },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-[#C7D5C0] bg-white p-4 shadow-sm"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                  {kpi.label}
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold text-[#163B2D]">{kpi.value}</p>
              </div>
            ))}
          </div>

          {/* INSIGHTS FROM THE DATA */}
          <div className="mb-8 rounded-3xl border border-[#163B2D]/20 bg-[#163B2D] p-6 text-[#F7F5EC] shadow-md">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C7D5C0]">
              <Sparkles className="h-4 w-4 text-[#DDA8A8]" />
              <span>Insights From The Data (Calculated Live)</span>
            </div>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {analytics.insights.map((line, i) => (
                <li
                  key={i}
                  className="rounded-2xl border border-[#C7D5C0]/20 bg-white/5 px-4 py-3 text-sm leading-relaxed text-[#F7F5EC]/92"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* A. Species Distribution by Region */}
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm">
              <div className="mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                  Chart A · Pandas GroupBy Region
                </span>
                <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
                  Species &amp; Record Distribution by Region
                </h2>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.regionStats}
                    margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#C7D5C0" strokeOpacity={0.5} />
                    <XAxis dataKey="shortRegion" tick={{ fill: '#163B2D', fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#163B2D', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltipBox />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="records"
                      name="GBIF Records"
                      fill="#163B2D"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="speciesCount"
                      name="Unique Species"
                      fill="#426B4F"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#163B2D]/75">
                Compares illustrative locality counts and unique documented species across the five
                Himalayan states/UTs.
              </p>
            </div>

            {/* B. Flowering Season Analysis */}
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm">
              <div className="mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                  Chart B · Phenological Distribution
                </span>
                <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
                  Monthly Flowering Season Analysis
                </h2>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.monthlyFlowering}
                    margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#C7D5C0" strokeOpacity={0.5} />
                    <XAxis dataKey="month" tick={{ fill: '#163B2D', fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#163B2D', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltipBox />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="peakSpecies"
                      stackId="a"
                      name="Peak Bloom Species"
                      fill="#426B4F"
                    />
                    <Bar
                      dataKey="extendedSpecies"
                      stackId="a"
                      name="Extended / Altitudinal Bloom"
                      fill="#DDA8A8"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#163B2D]/75">
                Based on verified botanical reference ranges showing the spring pulse (March–May)
                and peak monsoon alpine bloom (June–August).
              </p>
            </div>

            {/* C. Altitude vs Species Scatter Plot */}
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm">
              <div className="mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                  Chart C · Numerical Elevation Scatter
                </span>
                <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
                  Elevation vs. Flowering Duration
                </h2>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 16, left: -8, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#C7D5C0" strokeOpacity={0.5} />
                    <XAxis
                      type="number"
                      dataKey="elevation_m"
                      name="Elevation"
                      unit=" m"
                      domain={[800, 6500]}
                      tick={{ fill: '#163B2D', fontSize: 11 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="bloomDurationMonths"
                      name="Bloom Window"
                      unit=" mo"
                      domain={[1, 5]}
                      allowDecimals={false}
                      tick={{ fill: '#163B2D', fontSize: 11 }}
                    />
                    <ZAxis range={[75, 75]} />
                    <Tooltip content={<ScatterTooltipBox />} cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter
                      name="Illustrative Records"
                      data={analytics.elevationScatter}
                      fill="#92745B"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#163B2D]/75">
                Plots each illustrative record’s elevation (m) against its primary bloom duration
                (observational pattern, not direct causation).
              </p>
            </div>

            {/* D. Plant Family Distribution Donut Chart */}
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm">
              <div className="mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                  Chart D · Taxonomic Composition
                </span>
                <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
                  Plant Family Distribution
                </h2>
              </div>
              <div className="grid items-center gap-4 sm:grid-cols-12">
                <div className="h-64 sm:col-span-7">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.familyDistribution}
                        dataKey="records"
                        nameKey="family"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={88}
                        paddingAngle={3}
                      >
                        {analytics.familyDistribution.map((entry, idx) => (
                          <Cell
                            key={entry.family}
                            fill={BOTANICAL_PALETTE[idx % BOTANICAL_PALETTE.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltipBox />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 sm:col-span-5">
                  {analytics.familyDistribution.map((fam, idx) => (
                    <div key={fam.family} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#163B2D]">
                        <span
                          className="h-3 w-3 shrink-0 rounded-sm"
                          style={{
                            backgroundColor: BOTANICAL_PALETTE[idx % BOTANICAL_PALETTE.length],
                          }}
                        />
                        <span className="font-medium">{fam.family}</span>
                      </span>
                      <span className="font-mono text-[#163B2D]/75">
                        {fam.records} rec ({fam.speciesCount} sp)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#163B2D]/75">
                Shows taxonomic share across the active filtered selection.
              </p>
            </div>

            {/* E. Observation Density Heatmap Matrix */}
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm lg:col-span-2">
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                    Chart E · Pivot Table Heatmap (Elevation Band × Region)
                  </span>
                  <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
                    Observation Density Matrix Across Himalayan Belts
                  </h2>
                </div>
                <span className="text-[11px] text-[#163B2D]/70">
                  Cell values = illustrative locality records in active filter
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-separate border-spacing-2 text-left text-xs">
                  <thead>
                    <tr>
                      <th className="py-2 pr-3 font-semibold uppercase tracking-wider text-[#426B4F]">
                        Elevation Zone
                      </th>
                      {HIMALAYAN_REGIONS.map((reg) => (
                        <th
                          key={reg.id}
                          className="px-2 py-2 text-center font-semibold text-[#163B2D]"
                        >
                          {reg.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.heatmapMatrix.map((row) => (
                      <tr key={row.band}>
                        <td className="whitespace-nowrap py-2 pr-3 font-medium text-[#163B2D]">
                          {row.band}
                        </td>
                        {HIMALAYAN_REGIONS.map((reg) => {
                          const val = row[reg.name] || 0;
                          return (
                            <td
                              key={reg.id}
                              className={`rounded-xl px-3 py-3 text-center font-mono transition ${heatCellStyle(
                                val
                              )}`}
                            >
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#163B2D]/75">
                Two-dimensional Pandas <code className="rounded bg-[#F7F5EC] px-1">pivot_table</code>{' '}
                aggregation across elevation belts and Himalayan states.
              </p>
            </div>

            {/* F. Regional Average Elevation Comparison */}
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm lg:col-span-2">
              <div className="mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
                  Chart F · Regional Elevation Comparison
                </span>
                <h2 className="font-editorial text-2xl font-bold text-[#163B2D]">
                  Mean Recorded Elevation by Himalayan Region
                </h2>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.regionStats}
                    layout="vertical"
                    margin={{ top: 5, right: 24, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#C7D5C0" strokeOpacity={0.5} />
                    <XAxis
                      type="number"
                      unit=" m"
                      domain={[0, 6000]}
                      tick={{ fill: '#163B2D', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="shortRegion"
                      width={90}
                      tick={{ fill: '#163B2D', fontSize: 12 }}
                    />
                    <Tooltip content={<CustomTooltipBox />} />
                    <Bar
                      dataKey="avgElevation"
                      name="Mean Elevation (m)"
                      fill="#92745B"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#163B2D]/75">
                Compares mean elevations across regional samples in the active filter selection.
              </p>
            </div>
          </div>
        </>
      )}

      {/* VIEW 2: TABLE */}
      {activeTab === 'table' && (
        <OccurrenceTableView
          records={analytics.filteredRecords}
          onSelectSpeciesById={onSelectSpeciesById}
        />
      )}

      {/* VIEW 3: GALLERY */}
      {activeTab === 'gallery' && (
        <OccurrenceGalleryView
          records={analytics.filteredRecords}
          onSelectSpeciesById={onSelectSpeciesById}
        />
      )}

      {/* VIEW 4: MAP */}
      {activeTab === 'map' && (
        <OccurrenceMapView
          records={analytics.filteredRecords}
          onSelectSpeciesById={onSelectSpeciesById}
        />
      )}

      {/* VIEW 5: RELATED NETWORK */}
      {activeTab === 'related' && (
        <RelatedNetworkView
          records={analytics.filteredRecords}
          onSelectSpeciesById={onSelectSpeciesById}
        />
      )}

      {/* VIEW 6: DOWNLOAD */}
      {activeTab === 'download' && <DatasetDownloadView records={analytics.filteredRecords} />}
    </section>
  );
}
