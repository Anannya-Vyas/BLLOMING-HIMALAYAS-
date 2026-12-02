import gbifObservations from './gbifObservations.js';

export const MONTHS = [
  { index: 1, short: 'Jan', name: 'January', season: 'Winter' },
  { index: 2, short: 'Feb', name: 'February', season: 'Late Winter' },
  { index: 3, short: 'Mar', name: 'March', season: 'Spring' },
  { index: 4, short: 'Apr', name: 'April', season: 'Spring' },
  { index: 5, short: 'May', name: 'May', season: 'Late Spring' },
  { index: 6, short: 'Jun', name: 'June', season: 'Pre-Monsoon / Summer' },
  { index: 7, short: 'Jul', name: 'July', season: 'Monsoon' },
  { index: 8, short: 'Aug', name: 'August', season: 'Monsoon' },
  { index: 9, short: 'Sep', name: 'September', season: 'Post-Monsoon' },
  { index: 10, short: 'Oct', name: 'October', season: 'Autumn' },
  { index: 11, short: 'Nov', name: 'November', season: 'Late Autumn' },
  { index: 12, short: 'Dec', name: 'December', season: 'Winter' },
];

export const HIMALAYAN_REGIONS = [
  {
    id: 'jammu-kashmir',
    name: 'Jammu & Kashmir',
    sector: 'Western Himalaya',
    center: [34.08, 74.8],
    elevationBand: '1,600 – 4,500 m',
    climateNote: 'Temperate montane valleys transitioning to cold alpine ridges and Pir Panjal meadows.',
  },
  {
    id: 'himachal-pradesh',
    name: 'Himachal Pradesh',
    sector: 'Western Himalaya',
    center: [31.95, 77.45],
    elevationBand: '1,500 – 4,600 m',
    climateNote: 'Rich sub-alpine conifer belts, Great Himalayan National Park valleys, and trans-Himalayan slopes.',
  },
  {
    id: 'uttarakhand',
    name: 'Uttarakhand',
    sector: 'Central-Western Himalaya',
    center: [30.72, 79.6],
    elevationBand: '1,400 – 4,800 m',
    climateNote: 'Monsoon-nourished alpine meadows including Valley of Flowers, Kedarnath, and Hemkund basins.',
  },
  {
    id: 'sikkim',
    name: 'Sikkim',
    sector: 'Eastern Himalaya',
    center: [27.68, 88.6],
    elevationBand: '1,500 – 5,200 m',
    climateNote: 'High-humidity eastern Himalayan biodiversity hotspot spanning Yumthang, Lachen, and Kyongnosla.',
  },
  {
    id: 'arunachal-pradesh',
    name: 'Arunachal Pradesh',
    sector: 'Eastern Himalaya',
    center: [27.58, 91.95],
    elevationBand: '1,500 – 5,200 m',
    climateNote: 'Cloud-draped eastern passes around Tawang and Sela supporting rare Meconopsis and rhododendrons.',
  },
];

export const SPECIES_CATALOG = [
  {
    species_id: 'saussurea-obvallata',
    common_name: 'Brahma Kamal',
    scientific_name: 'Saussurea obvallata',
    family: 'Asteraceae',
    local_names: ['Brahma Kamal', 'Kon', 'Sacred Himalayan Lotus'],
    description:
      'An iconic high-alpine perennial revered in Himalayan culture and celebrated as the State Flower of Uttarakhand. Its dense purple-black flower heads sit sheltered inside large, translucent, boat-shaped pale-yellow bracts that trap solar warmth and shield pollen from freezing mountain winds and UV radiation.',
    characteristics:
      'Stout, hollow stem (15–45 cm) crowned by papery, translucent cream-yellow floral bracts enclosing 2–6 dark purple capitula (flower heads); oblong-lanceolate toothed basal leaves.',
    regions: ['Uttarakhand', 'Himachal Pradesh', 'Sikkim', 'Arunachal Pradesh', 'Jammu & Kashmir'],
    habitat: 'Rocky alpine scree, glacial moraines, wet grassy ledges, and boulders near mountain streams.',
    elevation_min_m: 3000,
    elevation_max_m: 4800,
    flowering_start_month: 7,
    flowering_end_month: 8,
    peak_months: [7, 8],
    extended_months: [9],
    flowering_notes: 'Main bloom occurs mid-monsoon (July–August); papery bracts often persist into September.',
    season_group: 'Monsoon',
    ecological_importance:
      'Specialized alpine thermoregulation ("greenhouse bract" microclimate) facilitates pollination by high-altitude bumblebees and flies during short monsoon windows.',
    conservation_status: 'Regionally Threatened / Protected in Uttarakhand',
    conservation_badge: 'Regional Watch',
    conservation_verified_note:
      'Not globally assessed on the IUCN Red List; documented as regionally threatened/vulnerable in heavily harvested Indian Himalayan pockets due to ceremonial & medicinal collection.',
    image: '/images/brahma-kamal.jpg',
    image_credit: 'Botanical visualization plate (Blooming Himalayas Local Archive)',
    sources: [
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
      { label: 'India Flora Online (IISc)', url: 'https://indiaflora-ces.iisc.ac.in/' },
      { label: 'Botanical Survey of India (BSI)', url: 'https://bsi.gov.in/' },
    ],
  },
  {
    species_id: 'meconopsis-grandis',
    common_name: 'Himalayan Blue Poppy',
    scientific_name: 'Meconopsis grandis',
    family: 'Papaveraceae',
    local_names: ['Himalayan Blue Poppy', 'Tibetan Poppy'],
    description:
      'Celebrated by plant explorers for its luminous, papery sky-blue to cerulean petals framing a dense boss of golden-yellow stamens. Adapted to humid, mist-laden Eastern Himalayan slopes, it thrives where snowmelt meets cool summer monsoons.',
    characteristics:
      'Erect bristly stem (40–100 cm) bearing nodding or saucer-shaped 4–6 petalled blue flowers (up to 12 cm across) with golden anthers; coarsely toothed, hairy leaves.',
    regions: ['Sikkim', 'Arunachal Pradesh'],
    habitat: 'Sub-alpine and alpine meadows, dwarf rhododendron scrub, and moist gravelly slopes.',
    elevation_min_m: 3000,
    elevation_max_m: 5200,
    flowering_start_month: 6,
    flowering_end_month: 8,
    peak_months: [6, 7, 8],
    extended_months: [],
    flowering_notes: 'Blooms during late spring to peak summer monsoon (June–August) following snowmelt.',
    season_group: 'Summer / Monsoon',
    ecological_importance:
      'Important nectarless pollen resource for high-elevation bumblebees; sensitive bio-indicator of Eastern Himalayan alpine moisture regimes.',
    conservation_status: 'Not Globally Evaluated (Rare Regional Alpine)',
    conservation_badge: 'Unassessed / Rare',
    conservation_verified_note:
      'Accepted taxon in POWO & WFO; not formally evaluated on the global IUCN Red List, though treated as a rare, habitat-restricted alpine perennial in regional floras.',
    image: '/images/himalayan-blue-poppy.jpg',
    image_credit: 'Botanical visualization plate (Blooming Himalayas Local Archive)',
    sources: [
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
      { label: 'GBIF Species Occurrence Backbone', url: 'https://www.gbif.org/' },
    ],
  },
  {
    species_id: 'rhododendron-arboreum',
    common_name: 'Tree Rhododendron (Buransh)',
    scientific_name: 'Rhododendron arboreum',
    family: 'Ericaceae',
    local_names: ['Buransh', 'Burans', 'Lali Gurans'],
    description:
      'A keystone evergreen montane tree whose brilliant crimson-scarlet bell-shaped flower trusses ignite Himalayan oak and conifer forests every spring. It is the State Tree of Uttarakhand and the State Flower of Nagaland.',
    characteristics:
      'Evergreen tree (up to 15–20 m) with furrowed bark, dark glossy green oblong leaves (silvery-rusty beneath), and dense hemispherical trusses of 15–20 scarlet-crimson flowers.',
    regions: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand', 'Sikkim', 'Arunachal Pradesh'],
    habitat: 'Temperate broadleaf, oak-rhododendron, and mixed montane forests across the entire Himalayan belt.',
    elevation_min_m: 1200,
    elevation_max_m: 3600,
    flowering_start_month: 3,
    flowering_end_month: 5,
    peak_months: [3, 4, 5],
    extended_months: [2, 6],
    flowering_notes: 'Primary spring bloom March–May; lower elevation populations may start in February while higher ridges extend to June.',
    season_group: 'Spring',
    ecological_importance:
      'Crucial early-season nectar source for Himalayan sunbirds, honeybees, and hill pollinators; stabilizes steep forested watersheds.',
    conservation_status: 'Least Concern (IUCN)',
    conservation_badge: 'Least Concern',
    conservation_verified_note:
      'Globally assessed as Least Concern (LC), though localized habitat fragmentation and heavy commercial flower harvesting occur near settlements.',
    image: '/images/rhododendron-arboreum.jpg',
    image_credit: 'Wikimedia Commons — Rhododendron arboreum flowers (CC BY-SA)',
    sources: [
      { label: 'India Flora Online (IISc)', url: 'https://indiaflora-ces.iisc.ac.in/' },
      { label: 'India Biodiversity Portal', url: 'https://indiabiodiversity.org/' },
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
    ],
  },
  {
    species_id: 'primula-denticulata',
    common_name: 'Himalayan Primrose',
    scientific_name: 'Primula denticulata',
    family: 'Primulaceae',
    local_names: ['Drumstick Primula', 'Toothed-leaf Primrose'],
    description:
      'One of the earliest heralds of spring in Himalayan pastures. Soon after winter snow recedes, sturdy pale stems lift dense spherical globes of violet-lilac flowers with bright golden eyes above fresh rosettes of toothed leaves.',
    characteristics:
      'Globular drumstick-like umbels (3–5 cm wide) of violet, lavender, or lilac florets with yellow centers; powdery-white (farinose) young stems and oblong finely toothed basal leaves.',
    regions: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand', 'Sikkim', 'Arunachal Pradesh'],
    habitat: 'Damp alpine meadows, stream margins, snowmelt hollows, and open grassy hillsides.',
    elevation_min_m: 2000,
    elevation_max_m: 4000,
    flowering_start_month: 3,
    flowering_end_month: 5,
    peak_months: [3, 4, 5],
    extended_months: [6],
    flowering_notes: 'Flowers early spring through late spring (March–May), persisting into June at higher altitudes.',
    season_group: 'Spring',
    ecological_importance:
      'Provides vital early-spring forage for emerging alpine pollinators across a broad elevational gradient from 2,000 to 4,000 m.',
    conservation_status: 'Least Concern (IUCN)',
    conservation_badge: 'Least Concern',
    conservation_verified_note:
      'Broad Himalayan and SW Chinese distribution; classified as Least Concern globally.',
    image: '/images/primula-denticulata.jpg',
    image_credit: 'Wikimedia Commons — Primula denticulata by Ghislain118 (CC BY-SA)',
    sources: [
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
      { label: 'GBIF Occurrence Records', url: 'https://www.gbif.org/' },
    ],
  },
  {
    species_id: 'arisaema-jacquemontii',
    common_name: 'Himalayan Cobra Lily',
    scientific_name: 'Arisaema jacquemontii',
    family: 'Araceae',
    local_names: ['Jacquemont Cobra Lily', 'Saanp Ki Makki'],
    description:
      'A striking forest-understory aroid whose green-and-white striped hooded spathe tapers into a slender, upright whip-like tail. Like other Arisaema species, it exhibits sequential sex change depending on tuber energy reserves.',
    characteristics:
      'Single or paired palmate leaves with 5–7 elliptic leaflets; hooded green spathe striped with pale lines, arching forward and ending in a long upturned tail-tip.',
    regions: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand', 'Sikkim', 'Arunachal Pradesh'],
    habitat: 'Shaded temperate conifer/birch forest floors, shrubberies, and moist alpine meadow margins.',
    elevation_min_m: 2300,
    elevation_max_m: 4000,
    flowering_start_month: 6,
    flowering_end_month: 7,
    peak_months: [6, 7],
    extended_months: [],
    flowering_notes: 'Emerges and flowers in early monsoon (June–July); produces bright scarlet berry clusters by autumn.',
    season_group: 'Monsoon',
    ecological_importance:
      'Pollination depends on specialized fungus gnats attracted into the spathe chamber; bright autumn berries feed forest birds.',
    conservation_status: 'Least Concern (IUCN)',
    conservation_badge: 'Least Concern',
    conservation_verified_note:
      'Wide geographic distribution and stable populations across remote montane forest habitats.',
    image: '/images/arisaema-jacquemontii.jpg',
    image_credit: 'Botanical visualization plate (Blooming Himalayas Local Archive)',
    sources: [
      { label: 'India Biodiversity Portal', url: 'https://indiabiodiversity.org/' },
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
    ],
  },
  {
    species_id: 'leontopodium-himalayanum',
    common_name: 'Himalayan Edelweiss',
    scientific_name: 'Leontopodium himalayanum',
    family: 'Asteraceae',
    local_names: ['Himalayan Edelweiss', 'Buki Phool'],
    description:
      'Crowned with star-shaped rosettes of densely woolly, silver-white bracts, Himalayan Edelweiss endures intense alpine sunlight, frost, and drying winds up to 5,500 meters. Microscopic hollow hairs in its bracts scatter ultraviolet radiation.',
    characteristics:
      'Tufted perennial (5–25 cm) covered in dense white felted hairs; narrow linear leaves and star-like woolly white floral bracts surrounding tiny golden-brown central florets.',
    regions: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand', 'Sikkim', 'Arunachal Pradesh'],
    habitat: 'Exposed alpine meadows, cold desert ridges, rocky slopes, and glacial moraines.',
    elevation_min_m: 3000,
    elevation_max_m: 5500,
    flowering_start_month: 7,
    flowering_end_month: 10,
    peak_months: [7, 8, 9, 10],
    extended_months: [],
    flowering_notes: 'Extended alpine bloom from July through October across high-altitude zones.',
    season_group: 'Monsoon / Autumn',
    ecological_importance:
      'Pioneer cushion/tuft herb stabilizing fragile alpine soils above treeline; model species for UV-protective plant trichome adaptation.',
    conservation_status: 'Not Globally Evaluated (Widespread Alpine)',
    conservation_badge: 'Unassessed',
    conservation_verified_note:
      'Widely distributed across the Himalayas and Tibetan Plateau; localized harvesting pressure exists in some traditional-use valleys.',
    image: '/images/leontopodium-himalayanum.jpg',
    image_credit: 'Wikimedia Commons — Leontopodium himalayanum 01 (CC BY-SA)',
    sources: [
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
      { label: 'GBIF Species Occurrence Backbone', url: 'https://www.gbif.org/' },
    ],
  },
  {
    species_id: 'fritillaria-roylei',
    common_name: 'Himalayan Fritillary',
    scientific_name: 'Fritillaria roylei',
    family: 'Liliaceae',
    local_names: ['Kakoli', 'Kshirakakoli', 'Himalayan Fritillary'],
    description:
      'A graceful nodding bell-flower whose yellowish-green tepals are delicately tessellated (checkered) in dusty purple-brown. Highly prized in classical Himalayan medicine as an Astavarga herb, wild populations have suffered steep declines.',
    characteristics:
      'Unbranched erect stem (20–60 cm) with whorled linear-lanceolate leaves (often curled at tips) and solitary or paired drooping bell-shaped checkered greenish-yellow flowers.',
    regions: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand'],
    habitat: 'Sunny sub-alpine meadows, open grassy slopes, and birch-shrubbery edges of the Western Himalaya.',
    elevation_min_m: 2700,
    elevation_max_m: 4200,
    flowering_start_month: 6,
    flowering_end_month: 7,
    peak_months: [6, 7],
    extended_months: [],
    flowering_notes: 'Short summer flowering window from June to July, followed by capsule fruiting in August.',
    season_group: 'Summer / Monsoon',
    ecological_importance:
      'Key indicator species of healthy Western Himalayan sub-alpine meadows; flagship conservation priority for medicinal plant restoration.',
    conservation_status: 'Regionally Endangered / Critically Endangered',
    conservation_badge: 'Endangered (Regional)',
    conservation_verified_note:
      'Assessed regionally as Endangered to Critically Endangered in Uttarakhand, Himachal Pradesh, and Jammu & Kashmir due to unsustainable bulb harvesting.',
    image: '/images/fritillaria-roylei.jpg',
    image_credit: 'Botanical visualization plate (Blooming Himalayas Local Archive)',
    sources: [
      { label: 'Botanical Survey of India (BSI)', url: 'https://bsi.gov.in/' },
      { label: 'India Flora Online (IISc)', url: 'https://indiaflora-ces.iisc.ac.in/' },
    ],
  },
  {
    species_id: 'impatiens-glandulifera',
    common_name: 'Himalayan Balsam',
    scientific_name: 'Impatiens glandulifera',
    family: 'Balsaminaceae',
    local_names: ['Policeman’s Helmet', 'Jewelweed', 'Himalayan Balsam'],
    description:
      'Native to the Western Himalayan foothills and stream corridors, this tall annual produces vibrant orchid-like pink and magenta flowers. Its ripe seed capsules explode ballistically when touched, flinging seeds several meters.',
    characteristics:
      'Tall succulent hollow reddish stems (1–2 m); whorled serrated lanceolate leaves; showy helmet-shaped pink-to-purple flowers with nectar spurs.',
    regions: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand'],
    habitat: 'Moist stream banks, damp ravines, shaded gullies, and disturbed montane clearings.',
    elevation_min_m: 2000,
    elevation_max_m: 2500,
    flowering_start_month: 7,
    flowering_end_month: 10,
    peak_months: [7, 8, 9, 10],
    extended_months: [],
    flowering_notes: 'Prolific late-summer to autumn bloomer (July–October); occasionally recorded up to 4,000 m.',
    season_group: 'Monsoon / Autumn',
    ecological_importance:
      'High-nectar late-season resource for bees in its native Western Himalayan range; outside India/Pakistan it is a well-documented invasive riparian plant.',
    conservation_status: 'Least Concern (Native Range) / Invasive Globally',
    conservation_badge: 'Least Concern',
    conservation_verified_note:
      'Secure and abundant across native Western Himalayan river valleys; widely managed as an invasive species in Europe and North America.',
    image: '/images/impatiens-glandulifera.jpg',
    image_credit: 'Botanical visualization plate (Blooming Himalayas Local Archive)',
    sources: [
      { label: 'GBIF Species Occurrence Backbone', url: 'https://www.gbif.org/' },
      { label: 'Plants of the World Online (POWO)', url: 'https://powo.science.kew.org/' },
    ],
  },
];

/**
 * Real verified Himalayan plant occurrence records fetched from the public GBIF Occurrence API
 * (https://api.gbif.org/v1/occurrence/search) across Indian Himalayan states, with missing
 * elevation fields enriched via Open-Meteo Copernicus 90m DEM.
 */
export const OBSERVATION_RECORDS = gbifObservations;
