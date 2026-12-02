import { HIMALAYAN_REGIONS, MONTHS, OBSERVATION_RECORDS, SPECIES_CATALOG } from '../data/floraData.js';

export const STARTER_QUESTIONS = [
  'Tell me about Brahma Kamal.',
  'Which flowers grow in alpine regions?',
  'What makes the Himalayan Blue Poppy special?',
  'Why is altitude important for plant distribution?',
  'Which Himalayan plants have conservation concerns?',
];

function formatMonthRange(start, end) {
  const s = MONTHS.find((m) => m.index === start)?.name || '';
  const e = MONTHS.find((m) => m.index === end)?.name || '';
  return s && e ? `${s} – ${e}` : 'Requires verification';
}

function findMatchingSpecies(query) {
  const q = query.toLowerCase();
  return SPECIES_CATALOG.filter((sp) => {
    const tokens = [
      sp.common_name,
      sp.scientific_name,
      sp.family,
      ...sp.local_names,
    ].map((t) => t.toLowerCase());
    return tokens.some((t) => q.includes(t) || t.split(/\s+/).some((w) => w.length > 4 && q.includes(w)));
  });
}

function generateLocalSharcoReply(userQuery) {
  const q = userQuery.toLowerCase().trim();

  // 1. Direct species match
  const matched = findMatchingSpecies(q);
  if (matched.length === 1) {
    const sp = matched[0];
    return {
      text:
        `**${sp.common_name}** (*${sp.scientific_name}*, Family: ${sp.family})\n\n` +
        `${sp.description}\n\n` +
        `• **Elevation Range:** ${sp.elevation_min_m.toLocaleString()}–${sp.elevation_max_m.toLocaleString()} m\n` +
        `• **Primary Flowering:** ${formatMonthRange(sp.flowering_start_month, sp.flowering_end_month)} (${sp.flowering_notes})\n` +
        `• **Recorded Indian Himalayan Regions:** ${sp.regions.join(', ')}\n` +
        `• **Habitat:** ${sp.habitat}\n` +
        `• **Conservation Note:** ${sp.conservation_status}. ${sp.conservation_verified_note}`,
      relatedSpeciesId: sp.species_id,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 1b. Habitat vs Geographical Distribution conceptual question
  if (q.includes('habitat') && (q.includes('distribution') || q.includes('difference'))) {
    return {
      text:
        `In botany and biodiversity analytics, **habitat** and **geographical distribution** answer two distinct questions:\n\n` +
        `• **Habitat (Where & How It Lives Locally):** The specific ecological environment and micro-conditions a plant needs to survive—for example, *Saussurea obvallata* grows on rocky alpine scree and glacial moraines, while *Impatiens glandulifera* favors moist riparian stream banks.\n` +
        `• **Geographical Distribution (Where on the Map It Occurs):** The broader regional or state-level range where the species has been documented—for example, *Meconopsis grandis* is recorded in the Eastern Himalayas (Sikkim and Arunachal Pradesh), whereas *Rhododendron arboreum* spans all five Himalayan regions.\n\n` +
        `Note: In our Geo Explorer, mapped coordinates represent illustrative locality examples—not complete confirmed habitat boundaries.`,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 2. Alpine / high-altitude flora
  if (q.includes('alpine') || q.includes('high altitude') || q.includes('above 3000') || q.includes('high-altitude')) {
    const alpineSpecies = SPECIES_CATALOG.filter((s) => s.elevation_max_m >= 4000);
    const lines = alpineSpecies.map(
      (s) => `• **${s.common_name}** (*${s.scientific_name}*): ${s.elevation_min_m.toLocaleString()}–${s.elevation_max_m.toLocaleString()} m (${formatMonthRange(s.flowering_start_month, s.flowering_end_month)})`
    );
    return {
      text:
        `In our curated Himalayan dataset, **${alpineSpecies.length} species** reach high-alpine elevations (4,000 m and above):\n\n` +
        `${lines.join('\n')}\n\n` +
        `At these altitudes, plants evolve specialized adaptations—such as the translucent warming bracts of *Saussurea obvallata* and the UV-scattering woolly trichomes of *Leontopodium himalayanum*.`,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 3. Altitude importance
  if (q.includes('altitude') || q.includes('elevation') || q.includes('height')) {
    return {
      text:
        `Elevation is one of the strongest ecological gradients in the Himalayas because temperature, atmospheric pressure, snow-cover duration, UV radiation, and moisture shift rapidly with height:\n\n` +
        `• **Montane Forest Belt (1,200–2,500 m):** Supports woody canopy and riparian species like *Rhododendron arboreum* and *Impatiens glandulifera*.\n` +
        `• **Sub-Alpine Zone (2,500–3,500 m):** Transitional meadows and forest margins hosting *Primula denticulata*, *Arisaema jacquemontii*, and *Fritillaria roylei*.\n` +
        `• **Alpine Zone (3,500–5,500 m):** Treeless slopes where compressed monsoon summers favor specialized herbs like *Saussurea obvallata*, *Meconopsis grandis*, and *Leontopodium himalayanum*.\n\n` +
        `Note: In our Data Observatory scatter plot, elevation relationships are presented as observed associations rather than direct causal proof.`,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 4. Conservation concerns
  if (q.includes('conserv') || q.includes('endangered') || q.includes('threat') || q.includes('protect')) {
    return {
      text:
        `Among the 8 curated species in Blooming Himalayas, two carry notable regional conservation concerns:\n\n` +
        `• **Himalayan Fritillary (*Fritillaria roylei*):** Assessed regionally as **Endangered to Critically Endangered** across pockets of Uttarakhand, Himachal Pradesh, and Jammu & Kashmir due to unsustainable wild bulb harvesting for classical *Astavarga* formulations.\n` +
        `• **Brahma Kamal (*Saussurea obvallata*):** Not globally IUCN-assessed, but documented as **regionally threatened/vulnerable** in heavily visited alpine basins due to ceremonial and medicinal harvesting.\n\n` +
        `Meanwhile, *Rhododendron arboreum*, *Primula denticulata*, *Arisaema jacquemontii*, and native-range *Impatiens glandulifera* are listed as **Least Concern**. Where global IUCN evaluation is missing (such as *Meconopsis grandis*), status is explicitly marked unassessed rather than inferred.`,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 5. Season / Month / Bloom queries
  const matchedMonth = MONTHS.find((m) => q.includes(m.name.toLowerCase()) || q.includes(m.short.toLowerCase()));
  if (matchedMonth || q.includes('flower') || q.includes('bloom') || q.includes('season') || q.includes('monsoon') || q.includes('spring')) {
    if (matchedMonth) {
      const active = SPECIES_CATALOG.filter(
        (s) => s.peak_months.includes(matchedMonth.index) || s.extended_months.includes(matchedMonth.index)
      );
      if (active.length === 0) {
        return {
          text: `In **${matchedMonth.name}**, none of the 8 reference species in our curated atlas are in primary or documented extended bloom—most Himalayan alpine zones are under snowpack or dormancy.`,
          mode: 'Sharco · Local Botanical Knowledge Base',
        };
      }
      return {
        text:
          `During **${matchedMonth.name}** (${matchedMonth.season}), **${active.length} species** in our dataset have documented flowering activity:\n\n` +
          active
            .map(
              (s) =>
                `• **${s.common_name}** (*${s.scientific_name}*) — ${
                  s.peak_months.includes(matchedMonth.index) ? 'Peak bloom' : 'Extended / elevation-dependent bloom'
                }`
            )
            .join('\n'),
        mode: 'Sharco · Local Botanical Knowledge Base',
      };
    }

    return {
      text:
        `Himalayan flowering follows two strong seasonal pulses in our dataset:\n\n` +
        `• **Spring Pulse (March–May):** *Rhododendron arboreum* and *Primula denticulata* bloom as snow retreats from montane and sub-alpine belts.\n` +
        `• **Monsoon Pulse (June–August):** Peak diversity above 3,000 m, featuring *Saussurea obvallata*, *Meconopsis grandis*, *Arisaema jacquemontii*, and *Fritillaria roylei*, while *Leontopodium himalayanum* and *Impatiens glandulifera* extend into October.`,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 6. Region queries
  const matchedRegion = HIMALAYAN_REGIONS.find(
    (r) => q.includes(r.name.toLowerCase()) || (r.name === 'Jammu & Kashmir' && (q.includes('kashmir') || q.includes('j&k')))
  );
  if (matchedRegion) {
    const regSpecies = SPECIES_CATALOG.filter((s) => s.regions.includes(matchedRegion.name));
    const recCount = OBSERVATION_RECORDS.filter((r) => r.region === matchedRegion.name).length;
    return {
      text:
        `**${matchedRegion.name}** (${matchedRegion.sector}, ${matchedRegion.elevationBand}):\n\n` +
        `${matchedRegion.climateNote}\n\n` +
        `Our atlas includes **${regSpecies.length} documented species** for this region (${recCount} illustrative locality points on the Geo Explorer map):\n` +
        regSpecies.map((s) => `• **${s.common_name}** (*${s.scientific_name}*)`).join('\n'),
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  // 7. Data / Dataset provenance query
  if (q.includes('data') || q.includes('source') || q.includes('gbif') || q.includes('accurate') || q.includes('verify')) {
    return {
      text:
        `Blooming Himalayas uses **verified taxonomic & elevation reference profiles** (sourced from POWO, India Flora Online, Botanical Survey of India, and GBIF) paired with **${OBSERVATION_RECORDS.length} verified Indian Himalayan GBIF occurrence records** fetched directly from \`api.gbif.org\` (cleaned from 323 raw API rows, with missing elevation fields enriched via Open-Meteo Copernicus 90m DEM).`,
      mode: 'Sharco · Local Botanical Knowledge Base',
    };
  }

  return {
    text:
      `I am **Sharco**, and I can help explore the **8 Himalayan species** in our curated atlas (*Brahma Kamal, Himalayan Blue Poppy, Tree Rhododendron, Himalayan Primrose, Himalayan Cobra Lily, Himalayan Edelweiss, Himalayan Fritillary,* and *Himalayan Balsam*), their elevation bands, flowering months, regions, and conservation status.\n\n` +
      `For botanical questions outside this verified local dataset, the information **requires external botanical verification** via POWO, India Flora Online, or the Botanical Survey of India.`,
    mode: 'Sharco · Local Botanical Knowledge Base',
  };
}

/**
 * Modular Sharco AI service.
 * Calls the server-side proxy (/api/sharco or VITE_SHARCO_API_ENDPOINT) first so GEMINI_API_KEY
 * never touches frontend code, and seamlessly falls back to the verified local botanical knowledge base.
 */
export async function askSharcoAssistant(userQuery) {
  const endpoint = import.meta?.env?.VITE_SHARCO_API_ENDPOINT?.trim() || '/api/sharco';
  const speciesContext = SPECIES_CATALOG.map((s) => ({
    species_id: s.species_id,
    common_name: s.common_name,
    scientific_name: s.scientific_name,
    family: s.family,
    elevation_m: [s.elevation_min_m, s.elevation_max_m],
    flowering_months: [s.flowering_start_month, s.flowering_end_month],
    regions: s.regions,
    habitat: s.habitat,
    conservation_status: s.conservation_status,
  }));

  if (typeof fetch === 'function' && typeof window !== 'undefined') {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userQuery, speciesContext }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data?.reply) {
          const matched = findMatchingSpecies(userQuery);
          return {
            text: data.reply,
            relatedSpeciesId: matched.length === 1 ? matched[0].species_id : undefined,
            mode: data.mode || 'Sharco · Gemini AI',
          };
        }
      }
    } catch {
      // Fall back cleanly to local botanical knowledge base
    }
  }

  return generateLocalSharcoReply(userQuery);
}

export const askFloraAssistant = askSharcoAssistant;
