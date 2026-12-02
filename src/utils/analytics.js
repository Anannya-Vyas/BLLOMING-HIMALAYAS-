import { HIMALAYAN_REGIONS, MONTHS, OBSERVATION_RECORDS, SPECIES_CATALOG } from '../data/floraData.js';

export const ELEVATION_BANDS = [
  { id: 'All', label: 'All Elevations', min: 0, max: 9000 },
  { id: 'montane', label: '≤ 2,500 m (Foothill / Montane)', min: 0, max: 2500 },
  { id: 'subalpine', label: '2,501–3,500 m (Sub-Alpine)', min: 2501, max: 3500 },
  { id: 'alpine', label: '3,501–4,500 m (Alpine)', min: 3501, max: 4500 },
  { id: 'nival', label: '4,501+ m (High Alpine / Nival)', min: 4501, max: 9000 },
];

/**
 * Computes all analytical aggregations, network graph data, and filtered records
 * directly from the active filter state (mirroring Pandas filtering, groupby, pivot_table, and NumPy stats).
 */
export function computeFloraAnalytics({
  speciesFilter = 'All',
  regionFilter = 'All',
  familyFilter = 'All',
  seasonFilter = 'All',
  monthFilter = 'All',
  conservationFilter = 'All',
  elevationBandFilter = 'All',
} = {}) {
  const speciesById = new Map(SPECIES_CATALOG.map((s) => [s.species_id, s]));
  const elevBand = ELEVATION_BANDS.find((b) => b.id === elevationBandFilter) || ELEVATION_BANDS[0];
  const monthIdx = monthFilter === 'All' ? null : Number(monthFilter);

  const filteredRecords = OBSERVATION_RECORDS.filter((rec) => {
    const sp = speciesById.get(rec.species_id);
    if (speciesFilter !== 'All' && rec.species_id !== speciesFilter) return false;
    if (regionFilter !== 'All' && rec.region !== regionFilter) return false;
    if (familyFilter !== 'All' && rec.family !== familyFilter) return false;
    if (seasonFilter !== 'All' && sp && !sp.season_group.toLowerCase().includes(seasonFilter.toLowerCase())) {
      return false;
    }
    if (monthIdx !== null && sp) {
      const bloomsInMonth = sp.peak_months.includes(monthIdx) || sp.extended_months.includes(monthIdx);
      if (!bloomsInMonth) return false;
    }
    if (conservationFilter !== 'All' && sp && sp.conservation_badge !== conservationFilter) {
      return false;
    }
    if (elevationBandFilter !== 'All') {
      if (rec.elevation_m < elevBand.min || rec.elevation_m > elevBand.max) return false;
    }
    return true;
  }).map((rec) => {
    const sp = speciesById.get(rec.species_id);
    return {
      ...rec,
      image: sp?.image || '',
      conservation_badge: sp?.conservation_badge || 'Unassessed',
      season_group: sp?.season_group || '',
    };
  });

  // A. Species & record distribution by region
  const regionStats = HIMALAYAN_REGIONS.map((reg) => {
    const recs = filteredRecords.filter((r) => r.region === reg.name);
    const uniqueSpecies = new Set(recs.map((r) => r.species_id)).size;
    const avgElev = recs.length
      ? Math.round(recs.reduce((acc, r) => acc + r.elevation_m, 0) / recs.length)
      : 0;
    return {
      region: reg.name,
      shortRegion: reg.name
        .replace('Jammu & Kashmir', 'J&K')
        .replace('Himachal Pradesh', 'Himachal')
        .replace('Arunachal Pradesh', 'Arunachal'),
      records: recs.length,
      speciesCount: uniqueSpecies,
      avgElevation: avgElev,
      sector: reg.sector,
    };
  });

  // B. Flowering season monthly analysis
  const activeSpeciesIds = new Set(filteredRecords.map((r) => r.species_id));
  const activeSpeciesList =
    activeSpeciesIds.size > 0
      ? SPECIES_CATALOG.filter((s) => activeSpeciesIds.has(s.species_id))
      : [];

  const monthlyFlowering = MONTHS.map((m) => {
    const peakCount = activeSpeciesList.filter((s) => s.peak_months.includes(m.index)).length;
    const extendedCount = activeSpeciesList.filter(
      (s) => !s.peak_months.includes(m.index) && s.extended_months.includes(m.index)
    ).length;
    const matchingRecords = filteredRecords.filter(
      (r) => m.index >= r.flowering_start_month && m.index <= r.flowering_end_month
    ).length;

    return {
      month: m.short,
      fullName: m.name,
      monthIndex: m.index,
      peakSpecies: peakCount,
      extendedSpecies: extendedCount,
      totalActiveSpecies: peakCount + extendedCount,
      recordCoverage: matchingRecords,
    };
  });

  // C. Elevation vs Species scatter points
  const elevationScatter = filteredRecords.map((r) => ({
    record_id: r.record_id,
    species: r.common_name,
    scientific_name: r.scientific_name,
    family: r.family,
    region: r.region,
    elevation_m: r.elevation_m,
    bloomDurationMonths: r.flowering_end_month - r.flowering_start_month + 1,
    locality: r.locality,
  }));

  // D. Plant family distribution
  const familyMap = new Map();
  filteredRecords.forEach((rec) => {
    if (!familyMap.has(rec.family)) {
      familyMap.set(rec.family, { family: rec.family, records: 0, speciesSet: new Set() });
    }
    const entry = familyMap.get(rec.family);
    entry.records += 1;
    entry.speciesSet.add(rec.species_id);
  });
  const familyDistribution = Array.from(familyMap.values())
    .map((f) => ({
      family: f.family,
      records: f.records,
      speciesCount: f.speciesSet.size,
    }))
    .sort((a, b) => b.records - a.records);

  // E. Regional x Elevation Zone Matrix (Heatmap table)
  const matrixBands = ELEVATION_BANDS.slice(1);
  const heatmapMatrix = matrixBands.map((band) => {
    const row = { band: band.label };
    HIMALAYAN_REGIONS.forEach((reg) => {
      const count = filteredRecords.filter(
        (r) => r.region === reg.name && r.elevation_m >= band.min && r.elevation_m <= band.max
      ).length;
      row[reg.name] = count;
    });
    return row;
  });

  // Numerical summary statistics (NumPy-style)
  const elevations = filteredRecords.map((r) => r.elevation_m).sort((a, b) => a - b);
  const elevMean = elevations.length
    ? Math.round(elevations.reduce((a, b) => a + b, 0) / elevations.length)
    : 0;
  const elevMedian = elevations.length
    ? elevations.length % 2 === 0
      ? Math.round((elevations[elevations.length / 2 - 1] + elevations[elevations.length / 2]) / 2)
      : elevations[Math.floor(elevations.length / 2)]
    : 0;
  const elevMin = elevations.length ? elevations[0] : 0;
  const elevMax = elevations.length ? elevations[elevations.length - 1] : 0;
  const elevStd = elevations.length
    ? Math.round(
        Math.sqrt(
          elevations.reduce((sum, val) => sum + Math.pow(val - elevMean, 2), 0) / elevations.length
        )
      )
    : 0;

  // Dynamic "Insights from the Data" derived strictly from filtered dataset
  const topRegion = [...regionStats].sort((a, b) => b.records - a.records)[0];
  const topFamily = familyDistribution[0];
  const peakMonth = [...monthlyFlowering].sort((a, b) => b.peakSpecies - a.peakSpecies)[0];

  const insights = [];
  if (filteredRecords.length === 0) {
    insights.push('No illustrative records match the active filter combination. Reset filters to inspect full patterns.');
  } else {
    if (topRegion && topRegion.records > 0) {
      insights.push(
        `${topRegion.region} accounts for the highest share in the active view with ${topRegion.records} verified GBIF records across ${topRegion.speciesCount} documented species.`
      );
    }
    if (topFamily) {
      insights.push(
        `${topFamily.family} is the most frequently represented botanical family in the current selection (${topFamily.records} records across ${topFamily.speciesCount} species).`
      );
    }
    if (peakMonth && peakMonth.peakSpecies > 0) {
      insights.push(
        `${peakMonth.fullName} shows the strongest flowering overlap, with ${peakMonth.peakSpecies} species in peak bloom across the selected dataset.`
      );
    }
    insights.push(
      `Recorded observation elevations span ${elevMin.toLocaleString()} m to ${elevMax.toLocaleString()} m (mean ${elevMean.toLocaleString()} m, median ${elevMedian.toLocaleString()} m, SD ±${elevStd.toLocaleString()} m).`
    );
  }

  return {
    filteredRecords,
    regionStats,
    monthlyFlowering,
    elevationScatter,
    familyDistribution,
    heatmapMatrix,
    stats: {
      totalRecords: filteredRecords.length,
      uniqueSpecies: activeSpeciesIds.size,
      uniqueFamilies: familyDistribution.length,
      elevMean,
      elevMedian,
      elevMin,
      elevMax,
      elevStd,
    },
    insights,
  };
}

/**
 * Builds an interactive Species–Family–Region–Observation cluster graph
 * inspired by Pl@ntNet GBIF's "Related" network visualization.
 */
export function buildRelatedNetwork(records) {
  const nodes = [];
  const edges = [];

  const activeRegions = Array.from(new Set(records.map((r) => r.region)));
  const activeSpecies = Array.from(new Set(records.map((r) => r.species_id)));
  const activeFamilies = Array.from(new Set(records.map((r) => r.family)));

  // Place Region hubs along a calm inner arc
  activeRegions.forEach((regName, idx) => {
    const angle = (idx / Math.max(1, activeRegions.length)) * Math.PI * 2 - Math.PI / 2;
    const x = 450 + Math.cos(angle) * 145;
    const y = 260 + Math.sin(angle) * 115;
    nodes.push({
      id: `region:${regName}`,
      label: regName,
      kind: 'region',
      x,
      y,
      radius: 16,
      meta: `${records.filter((r) => r.region === regName).length} locality records`,
    });
  });

  // Place Species nodes around a mid-outer ring
  const speciesById = new Map(SPECIES_CATALOG.map((s) => [s.species_id, s]));
  activeSpecies.forEach((spId, idx) => {
    const sp = speciesById.get(spId);
    const angle = (idx / Math.max(1, activeSpecies.length)) * Math.PI * 2 - Math.PI / 4;
    const x = 450 + Math.cos(angle) * 285;
    const y = 260 + Math.sin(angle) * 185;
    nodes.push({
      id: `species:${spId}`,
      speciesId: spId,
      label: sp?.common_name || spId,
      scientific: sp?.scientific_name || '',
      kind: 'species',
      x,
      y,
      radius: 14,
      meta: `${sp?.family || ''} · ${sp?.elevation_min_m?.toLocaleString()}–${sp?.elevation_max_m?.toLocaleString()} m`,
    });

    // Connect Species -> Family
    if (sp) {
      edges.push({
        id: `edge:sp-fam:${spId}:${sp.family}`,
        source: `species:${spId}`,
        target: `family:${sp.family}`,
        kind: 'taxonomy',
      });
    }
  });

  // Place Family nodes along outer corners / perimeter
  activeFamilies.forEach((fam, idx) => {
    const angle = (idx / Math.max(1, activeFamilies.length)) * Math.PI * 2 + 0.35;
    const x = 450 + Math.cos(angle) * 380;
    const y = 260 + Math.sin(angle) * 220;
    nodes.push({
      id: `family:${fam}`,
      label: fam,
      kind: 'family',
      x,
      y,
      radius: 10,
      meta: `Botanical family (${records.filter((r) => r.family === fam).length} records)`,
    });
  });

  // Place Observation satellite dots clustered around their species & linked to region
  const perSpeciesCount = new Map();
  records.forEach((rec) => {
    const spNode = nodes.find((n) => n.id === `species:${rec.species_id}`);
    if (!spNode) return;
    const count = perSpeciesCount.get(rec.species_id) || 0;
    perSpeciesCount.set(rec.species_id, count + 1);

    const subAngle = (count * 1.15) + 0.4;
    const x = spNode.x + Math.cos(subAngle) * 44;
    const y = spNode.y + Math.sin(subAngle) * 40;
    const obsId = `obs:${rec.record_id}`;

    nodes.push({
      id: obsId,
      speciesId: rec.species_id,
      label: rec.locality.replace(' (Illustrative Locality)', ''),
      kind: 'observation',
      x,
      y,
      radius: 5.5,
      meta: `${rec.common_name} · ${rec.region} · ${rec.elevation_m.toLocaleString()} m`,
    });

    edges.push({
      id: `edge:obs-sp:${rec.record_id}`,
      source: obsId,
      target: `species:${rec.species_id}`,
      kind: 'observation',
    });

    edges.push({
      id: `edge:obs-reg:${rec.record_id}`,
      source: `species:${rec.species_id}`,
      target: `region:${rec.region}`,
      kind: 'regional',
    });
  });

  // Deduplicate regional edges between same species & region
  const uniqueEdges = [];
  const seen = new Set();
  edges.forEach((e) => {
    const key = `${e.source}->${e.target}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueEdges.push(e);
    }
  });

  return { nodes, edges: uniqueEdges };
}

/**
 * Formats filtered observation records as RFC-4180 CSV for academic download.
 */
export function recordsToCsv(records) {
  const headers = [
    'record_id',
    'gbifID',
    'species_id',
    'common_name',
    'scientific_name',
    'family',
    'region',
    'locality',
    'latitude',
    'longitude',
    'raw_gbif_elevation_m',
    'elevation_m',
    'elevation_source',
    'flowering_start_month',
    'flowering_end_month',
    'observed_month',
    'observed_year',
    'event_date',
    'habitat',
    'conservation_status',
    'basis_of_record',
    'source',
    'gbif_url',
    'data_quality',
  ];

  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.join(','),
    ...records.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ];

  return lines.join('\n');
}
