import React, { useEffect, useMemo, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import {
  Compass,
  Info,
  Layers,
  MapPin,
  Mountain,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { HIMALAYAN_REGIONS, MONTHS, OBSERVATION_RECORDS, SPECIES_CATALOG } from '../data/floraData';

const ELEVATION_ZONES = [
  { id: 'all', label: 'All Elevation Zones', color: '#163B2D' },
  { id: 'montane', label: '≤ 2,500 m (Foothill / Montane)', min: 0, max: 2500, color: '#426B4F' },
  { id: 'subalpine', label: '2,501–3,500 m (Sub-Alpine)', min: 2501, max: 3500, color: '#92745B' },
  { id: 'alpine', label: '3,501–4,500 m (Alpine)', min: 3501, max: 4500, color: '#C26D6D' },
  { id: 'nival', label: '4,501+ m (High Alpine / Nival)', min: 4501, max: 9000, color: '#163B2D' },
];

function getElevationColor(elev) {
  if (elev <= 2500) return '#426B4F';
  if (elev <= 3500) return '#92745B';
  if (elev <= 4500) return '#C26D6D';
  return '#163B2D';
}

function getElevationZoneLabel(elev) {
  if (elev <= 2500) return 'Montane Belt';
  if (elev <= 3500) return 'Sub-Alpine Zone';
  if (elev <= 4500) return 'Alpine Zone';
  return 'High Alpine / Cold Steppe';
}

function formatMonthRange(start, end) {
  const s = MONTHS.find((m) => m.index === start)?.short || '';
  const e = MONTHS.find((m) => m.index === end)?.short || '';
  return `${s} – ${e}`;
}

function MapViewportController({ targetCenter, targetZoom }) {
  const map = useMap();
  useEffect(() => {
    if (targetCenter) {
      map.flyTo(targetCenter, targetZoom, { duration: 1.0 });
    }
  }, [map, targetCenter, targetZoom]);
  return null;
}

export default function GeoExplorer({ initialSpeciesFilter = 'All', onSelectSpeciesById }) {
  const [regionFilter, setRegionFilter] = useState('All');
  const [speciesFilter, setSpeciesFilter] = useState(initialSpeciesFilter || 'All');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [tileMode, setTileMode] = useState('topo');
  const [markerStyle, setMarkerStyle] = useState('elevation');
  const [activeRecord, setActiveRecord] = useState(null);
  const [viewport, setViewport] = useState({ center: [30.6, 82.8], zoom: 5 });

  useEffect(() => {
    if (initialSpeciesFilter && initialSpeciesFilter !== 'All') {
      setSpeciesFilter(initialSpeciesFilter);
    }
  }, [initialSpeciesFilter]);

  const speciesMap = useMemo(() => new Map(SPECIES_CATALOG.map((s) => [s.species_id, s])), []);

  const filteredRecords = useMemo(() => {
    return OBSERVATION_RECORDS.filter((rec) => {
      if (regionFilter !== 'All' && rec.region !== regionFilter) return false;
      if (speciesFilter !== 'All' && rec.species_id !== speciesFilter) return false;
      if (zoneFilter !== 'all') {
        const zone = ELEVATION_ZONES.find((z) => z.id === zoneFilter);
        if (zone && (rec.elevation_m < zone.min || rec.elevation_m > zone.max)) return false;
      }
      return true;
    });
  }, [regionFilter, speciesFilter, zoneFilter]);

  const handleSelectRegion = (regName) => {
    setRegionFilter(regName);
    setActiveRecord(null);
    if (regName === 'All') {
      setViewport({ center: [30.6, 82.8], zoom: 5 });
    } else {
      const reg = HIMALAYAN_REGIONS.find((r) => r.name === regName);
      if (reg) {
        setViewport({ center: reg.center, zoom: 8 });
      }
    }
  };

  const handleFocusRecord = (rec) => {
    setActiveRecord(rec);
    setViewport({ center: [rec.latitude, rec.longitude], zoom: 9 });
  };

  const resetAll = () => {
    setRegionFilter('All');
    setSpeciesFilter('All');
    setZoneFilter('all');
    setActiveRecord(null);
    setViewport({ center: [30.6, 82.8], zoom: 5 });
  };

  const selectedRegionInfo = HIMALAYAN_REGIONS.find((r) => r.name === regionFilter);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
            Spatial Biodiversity Exploration
          </span>
          <h1 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
            Geo Explorer: Himalayan Atlas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#163B2D]/78 sm:text-base">
            Explore recorded species distributions across five Indian Himalayan regions—from
            western temperate valleys in Jammu &amp; Kashmir to eastern alpine passes in Sikkim and
            Arunachal Pradesh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMarkerStyle((prev) => (prev === 'elevation' ? 'density' : 'elevation'))}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-sm transition ${
              markerStyle === 'density'
                ? 'border-[#C26D6D] bg-[#C26D6D] text-white'
                : 'border-[#C7D5C0] bg-white text-[#163B2D] hover:border-[#426B4F]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {markerStyle === 'density' ? 'View: Density Heatmap Rings' : 'View: Elevation Markers'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTileMode((prev) => (prev === 'topo' ? 'street' : 'topo'))}
            className="inline-flex items-center gap-2 rounded-full border border-[#C7D5C0] bg-white px-4 py-2 text-xs font-semibold text-[#163B2D] shadow-sm transition hover:border-[#426B4F]"
          >
            <Layers className="h-3.5 w-3.5 text-[#426B4F]" />
            <span>Map Layer: {tileMode === 'topo' ? 'Topographic' : 'Standard OSM'}</span>
          </button>

          {(regionFilter !== 'All' || speciesFilter !== 'All' || zoneFilter !== 'all') && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#163B2D] px-4 py-2 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Map</span>
            </button>
          )}
        </div>
      </div>

      {/* Scientific Honesty Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#92745B]/35 bg-[#92745B]/10 px-4 py-3 text-xs leading-relaxed text-[#163B2D]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#92745B]" />
        <p>
          <strong className="font-semibold">Source &amp; Ecological Caveat:</strong> Markers show{' '}
          <strong>{OBSERVATION_RECORDS.length} real verified GBIF occurrences</strong> fetched from{' '}
          <code className="font-mono">api.gbif.org</code> (with missing elevations enriched via
          Open-Meteo Copernicus 90m DEM). Recorded sightings represent documented observations—not
          confirmed complete natural habitat boundaries.
        </p>
      </div>

      {/* Regional Quick-Jump Pills & Dropdown Filters */}
      <div className="mb-6 space-y-4 rounded-3xl border border-[#C7D5C0] bg-white/85 p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
            Jump to Region:
          </span>
          <button
            type="button"
            onClick={() => handleSelectRegion('All')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              regionFilter === 'All'
                ? 'bg-[#163B2D] text-[#F7F5EC]'
                : 'border border-[#C7D5C0] bg-[#F7F5EC] text-[#163B2D] hover:border-[#426B4F]'
            }`}
          >
            All Regions ({OBSERVATION_RECORDS.length})
          </button>
          {HIMALAYAN_REGIONS.map((reg) => {
            const count = OBSERVATION_RECORDS.filter((r) => r.region === reg.name).length;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => handleSelectRegion(reg.name)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  regionFilter === reg.name
                    ? 'bg-[#163B2D] text-[#F7F5EC]'
                    : 'border border-[#C7D5C0] bg-[#F7F5EC] text-[#163B2D] hover:border-[#426B4F]'
                }`}
              >
                {reg.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 border-t border-[#C7D5C0]/50 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
              Filter by Species
            </label>
            <select
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              aria-label="Filter map by species"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/70 px-3 py-2 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            >
              <option value="All">All 8 Himalayan Species</option>
              {SPECIES_CATALOG.map((sp) => (
                <option key={sp.species_id} value={sp.species_id}>
                  {sp.common_name} ({sp.scientific_name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
              Filter by Elevation Band
            </label>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              aria-label="Filter map by elevation band"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/70 px-3 py-2 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            >
              {ELEVATION_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <div className="w-full rounded-xl border border-[#C7D5C0]/70 bg-[#F7F5EC] px-3.5 py-2 text-xs text-[#163B2D]">
              Displaying <strong className="font-semibold">{filteredRecords.length}</strong>{' '}
              verified GBIF markers across{' '}
              <strong className="font-semibold">
                {new Set(filteredRecords.map((r) => r.species_id)).size}
              </strong>{' '}
              species
            </div>
          </div>
        </div>
      </div>

      {/* Map + Inspector Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Leaflet Map Container */}
        <div className="overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white shadow-md lg:col-span-8">
          <div className="relative h-[500px] w-full sm:h-[560px]">
            <MapContainer
              center={viewport.center}
              zoom={viewport.zoom}
              scrollWheelZoom={true}
              className="h-full w-full z-10"
            >
              <MapViewportController targetCenter={viewport.center} targetZoom={viewport.zoom} />
              {tileMode === 'topo' ? (
                <TileLayer
                  attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, SRTM | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
                  url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                />
              ) : (
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
              )}

              {filteredRecords.map((rec) => {
                const sp = speciesMap.get(rec.species_id);
                const color = getElevationColor(rec.elevation_m);
                const isSelected = activeRecord?.record_id === rec.record_id;
                const isDensity = markerStyle === 'density';
                return (
                  <React.Fragment key={rec.record_id}>
                    {isDensity && (
                      <CircleMarker
                        center={[rec.latitude, rec.longitude]}
                        radius={26}
                        pathOptions={{
                          stroke: false,
                          fillColor: '#E07A38',
                          fillOpacity: 0.24,
                        }}
                        interactive={false}
                      />
                    )}
                    <CircleMarker
                      center={[rec.latitude, rec.longitude]}
                      radius={isSelected ? 11 : isDensity ? 9 : 8}
                      pathOptions={{
                        color: isDensity ? '#fff3e0' : '#F7F5EC',
                        weight: isSelected ? 3 : 2,
                        fillColor: isDensity ? '#C84B31' : color,
                        fillOpacity: 0.92,
                      }}
                      eventHandlers={{
                        click: () => setActiveRecord(rec),
                      }}
                    >
                      <Tooltip direction="top" offset={[0, -6]}>
                        <span className="font-semibold">{rec.common_name}</span> ·{' '}
                        {rec.elevation_m.toLocaleString()} m
                      </Tooltip>
                      <Popup maxWidth={270}>
                        <div className="space-y-2 p-0.5 text-[#163B2D]">
                          {sp && (
                            <img
                              src={sp.image}
                              alt={rec.common_name}
                              className="h-28 w-full rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <span className="inline-block rounded-full bg-[#92745B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5c4532]">
                              {rec.data_quality}
                            </span>
                            <h3 className="mt-1 font-editorial text-lg font-bold leading-tight text-[#163B2D]">
                              {rec.common_name}
                            </h3>
                            <p className="text-xs italic text-[#92745B]">{rec.scientific_name}</p>
                          </div>
                          <div className="space-y-0.5 text-[11px] text-[#163B2D]/85">
                            <p>
                              <strong>Locality:</strong> {rec.locality}
                            </p>
                            <p>
                              <strong>Region:</strong> {rec.region}
                            </p>
                            <p>
                              <strong>Elevation:</strong> {rec.elevation_m.toLocaleString()} m (
                              {getElevationZoneLabel(rec.elevation_m)})
                            </p>
                            <p>
                              <strong>Flowering:</strong>{' '}
                              {formatMonthRange(rec.flowering_start_month, rec.flowering_end_month)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectSpeciesById(rec.species_id)}
                            className="w-full rounded-lg bg-[#163B2D] px-3 py-1.5 text-center text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
                          >
                            Open Species Profile
                          </button>
                        </div>
                      </Popup>
                    </CircleMarker>
                  </React.Fragment>
                );
              })}
            </MapContainer>
          </div>

          {/* Map Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C7D5C0] bg-[#F7F5EC] px-5 py-3 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[#163B2D]">
              <Mountain className="h-3.5 w-3.5 text-[#426B4F]" />
              Elevation Legend:
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {ELEVATION_ZONES.slice(1).map((z) => (
                <span key={z.id} className="inline-flex items-center gap-1.5 text-[#163B2D]/85">
                  <span
                    className="h-3 w-3 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: z.color }}
                  />
                  {z.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Locality Inspector */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {/* Selected Region or Active Record Card */}
          {activeRecord ? (
            <div className="rounded-3xl border border-[#426B4F]/40 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#92745B]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#5c4532]">
                  {activeRecord.data_quality}
                </span>
                <span className="font-mono text-xs text-[#426B4F]">{activeRecord.record_id}</span>
              </div>
              <h2 className="mt-2 font-editorial text-2xl font-bold text-[#163B2D]">
                {activeRecord.common_name}
              </h2>
              <p className="text-xs italic text-[#92745B]">{activeRecord.scientific_name}</p>
              <div className="mt-3 space-y-1.5 text-xs text-[#163B2D]/85">
                <p>
                  <strong>Locality:</strong> {activeRecord.locality}
                </p>
                <p>
                  <strong>Coordinates:</strong>{' '}
                  <span className="font-mono">
                    {activeRecord.latitude.toFixed(2)}° N, {activeRecord.longitude.toFixed(2)}° E
                  </span>
                </p>
                <p>
                  <strong>Elevation:</strong> {activeRecord.elevation_m.toLocaleString()} m (
                  {getElevationZoneLabel(activeRecord.elevation_m)})
                </p>
                <p>
                  <strong>Source Basis:</strong> {activeRecord.source}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectSpeciesById(activeRecord.species_id)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#163B2D] px-4 py-2 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#DDA8A8]" />
                <span>Inspect Full Botanical Profile</span>
              </button>
              {activeRecord.gbif_url && (
                <a
                  href={activeRecord.gbif_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-4 py-1.5 text-[11px] font-semibold text-[#426B4F] hover:border-[#426B4F]"
                >
                  Verify Occurrence on GBIF ({activeRecord.gbifID})
                </a>
              )}
            </div>
          ) : selectedRegionInfo ? (
            <div className="rounded-3xl border border-[#C7D5C0] bg-[#163B2D] p-5 text-[#F7F5EC] shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C7D5C0]">
                <Compass className="h-4 w-4" />
                <span>{selectedRegionInfo.sector}</span>
              </div>
              <h2 className="mt-1 font-editorial text-2xl font-bold">{selectedRegionInfo.name}</h2>
              <p className="mt-1 font-mono text-xs text-[#DDA8A8]">
                {selectedRegionInfo.elevationBand}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#F7F5EC]/85">
                {selectedRegionInfo.climateNote}
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#C7D5C0] bg-white p-5 shadow-sm">
              <h2 className="font-editorial text-xl font-bold text-[#163B2D]">
                Click Any Marker or Locality
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#163B2D]/75">
                Select a circle marker on the map or choose a protected-area locality below to zoom
                in and inspect its species profile and elevation zone.
              </p>
            </div>
          )}

          {/* Scrollable Locality List */}
          <div className="flex-1 overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white shadow-sm">
            <div className="border-b border-[#C7D5C0]/60 bg-[#F7F5EC] px-5 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
                Filtered Locality Records ({filteredRecords.length})
              </h3>
            </div>
            <div className="max-h-[360px] divide-y divide-[#C7D5C0]/40 overflow-y-auto">
              {filteredRecords.length === 0 ? (
                <p className="p-5 text-xs text-[#163B2D]/70">
                  No locality points match this filter combination.
                </p>
              ) : (
                filteredRecords.map((rec) => {
                  const isActive = activeRecord?.record_id === rec.record_id;
                  return (
                    <button
                      key={rec.record_id}
                      type="button"
                      onClick={() => handleFocusRecord(rec)}
                      className={`flex w-full items-start justify-between gap-3 px-5 py-3.5 text-left transition ${
                        isActive ? 'bg-[#C7D5C0]/30' : 'hover:bg-[#F7F5EC]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#163B2D]">{rec.common_name}</p>
                        <p className="text-[11px] text-[#163B2D]/70">
                          {rec.locality.replace(' (Illustrative Locality)', '')}
                        </p>
                        <p className="mt-0.5 text-[10px] font-medium text-[#426B4F]">
                          {rec.region}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F7F5EC] px-2.5 py-1 font-mono text-[11px] font-medium text-[#163B2D] border border-[#C7D5C0]">
                        <MapPin className="h-3 w-3 text-[#92745B]" />
                        {rec.elevation_m} m
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
