import React from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from 'react-leaflet';
import { ExternalLink, Info } from 'lucide-react';
import { MONTHS } from '../../data/floraData';

function formatMonthRange(start, end) {
  const s = MONTHS.find((m) => m.index === start)?.short || '';
  const e = MONTHS.find((m) => m.index === end)?.short || '';
  return `${s} – ${e}`;
}

export default function OccurrenceMapView({ records, onSelectSpeciesById }) {
  if (records.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#C7D5C0] bg-white p-12 text-center">
        <p className="font-editorial text-2xl font-bold text-[#163B2D]">
          No Georeferenced Records Match Active Filters
        </p>
        <p className="mt-2 text-xs text-[#163B2D]/70">
          Reset or adjust the filter pills above to display spatial density clusters across the
          Himalayan belt.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C7D5C0]/60 bg-[#F7F5EC] px-5 py-3 text-xs">
          <span className="font-semibold text-[#163B2D]">
            Spatial Observation Density Map ({records.length} verified GBIF records)
          </span>
          <span className="inline-flex items-center gap-2 text-[11px] text-[#163B2D]/75">
            <span className="h-3 w-3 rounded-full bg-[#E07A38]/40 border border-[#C84B31]" />
            Glowing rings show spatial concentration of recorded GBIF sightings
          </span>
        </div>

        <div className="h-[520px] w-full">
          <MapContainer
            center={[30.6, 82.8]}
            zoom={5}
            scrollWheelZoom={true}
            className="h-full w-full z-10"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {records.map((rec) => (
              <React.Fragment key={rec.record_id}>
                <CircleMarker
                  center={[rec.latitude, rec.longitude]}
                  radius={26}
                  pathOptions={{
                    stroke: false,
                    fillColor: '#E07A38',
                    fillOpacity: 0.25,
                  }}
                  interactive={false}
                />
                <CircleMarker
                  center={[rec.latitude, rec.longitude]}
                  radius={8}
                  pathOptions={{
                    color: '#FFF6EB',
                    weight: 2,
                    fillColor: '#C84B31',
                    fillOpacity: 0.92,
                  }}
                >
                  <Tooltip direction="top" offset={[0, -6]}>
                    <span className="font-semibold italic">{rec.scientific_name}</span> ·{' '}
                    {rec.region} ({rec.elevation_m.toLocaleString()} m)
                  </Tooltip>
                  <Popup maxWidth={250}>
                    <div className="space-y-1.5 text-xs text-[#163B2D]">
                      {rec.image && (
                        <img
                          src={rec.image}
                          alt={rec.common_name}
                          className="h-24 w-full rounded-lg object-cover"
                        />
                      )}
                      <span className="inline-block rounded-full bg-[#92745B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5c4532]">
                        {rec.data_quality}
                      </span>
                      <p className="font-editorial text-base font-bold leading-tight">
                        {rec.common_name}
                      </p>
                      <p className="italic text-[#92745B]">{rec.scientific_name}</p>
                      <p className="text-[11px]">
                        {rec.locality.replace(' (Illustrative Locality)', '')}, {rec.region}
                      </p>
                      <p className="font-mono text-[11px]">
                        {rec.elevation_m.toLocaleString()} m ·{' '}
                        {formatMonthRange(rec.flowering_start_month, rec.flowering_end_month)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectSpeciesById?.(rec.species_id)}
                        className="mt-1 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#163B2D] px-3 py-1.5 text-[11px] font-semibold text-[#F7F5EC] hover:bg-[#426B4F]"
                      >
                        <span>Open Profile</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  </Popup>
                </CircleMarker>
              </React.Fragment>
            ))}
          </MapContainer>
        </div>
      </div>

      <div className="flex items-start gap-2 text-[11px] text-[#163B2D]/75">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#92745B]" />
        <p>
          Coordinates come directly from verified GBIF Occurrence API records in Indian Himalayan
          states. Recorded sightings do not represent complete natural habitat boundaries.
        </p>
      </div>
    </div>
  );
}
