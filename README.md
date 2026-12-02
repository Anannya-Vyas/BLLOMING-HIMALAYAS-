# Blooming Himalayas

> **An Interactive Digital Atlas of Himalayan Flora**  
> *"Where every flower tells a story, and every data point reveals a pattern."*

Blooming Himalayas is an interactive biodiversity exploration, geospatial mapping, and data analytics platform built for **Data Analytics and Visualization** (B.Tech CSE — AI & ML, NIELIT Deemed to be University). It combines real verified plant sightings from **GBIF**, curated botanical profiles, interactive charts, a voice-enabled AI guide (**Sharco**), and an executable Python **Jupyter Notebook** (`notebooks/blooming_himalayas_analysis.ipynb`).

---

## Key Features

- **Cinematic Himalayan Entrance:** Atmospheric alpine introduction with drifting mist, mountain contour lines, `Skip Intro`, and `prefers-reduced-motion` accessibility support.
- **Flora Atlas & Pronunciation:** Searchable, filterable, and sortable library of 8 curated Himalayan flowering species with detailed specimen sheets, elevation range bars, conservation notes, and built-in **Web Speech API** pronunciation for common and Latin names.
- **Geo Explorer:** Interactive **Leaflet** map spanning **Jammu & Kashmir, Himachal Pradesh, Uttarakhand, Sikkim, and Arunachal Pradesh** with Topographic/OSM layers, elevation markers, and density heatmap rings.
- **Data Observatory (6 Synchronized Views):**
  - **Dashboard:** Interactive **Recharts** visualizations (Regional Bar Chart, Monthly Flowering Chart, Elevation Scatter, Family Donut, Elevation × Region Heatmap Matrix, Regional Mean Elevation) + live-calculated summary statistics and insights.
  - **Table:** Sortable occurrence table with clickable `GBIF #` verification links.
  - **Gallery:** Photographic specimen mosaic.
  - **Map:** Spatial density cluster view.
  - **Related:** Interactive SVG ecological & taxonomic network graph.
  - **Download:** One-click CSV & JSON export of filtered records.
- **Bloom Calendar:** 12-month phenological explorer and annual species matrix.
- **Himalayan Soundscapes:** Floating ambient audio player with 5 locally bundled CC/Public-Domain folk, flute, singing bowl, and nature recordings (off by default).
- **Sharco Voice AI:** Hands-free voice-input (`SpeechRecognition`) and spoken-answer (`SpeechSynthesis`) botanical assistant powered by Groq API (`/api/sharco`) with an offline local botanical knowledge-base fallback.
- **Contribute a Sighting:** Private photo/video upload and `MediaRecorder` voice description form routed to Google Drive via Google Apps Script (`google-apps-script/DriveUploader.gs`).

---

## Data Sources & Preprocessing

1. **GBIF Occurrence API (`https://api.gbif.org/v1/occurrence/search`):**
   - Downloaded **323 raw Indian occurrence records** across all 8 species (`data/gbif_himalayan_raw.csv`).
   - Cleaned in Python/Pandas: deduplicated by `gbifID`, normalized inconsistent state names (`Jammu and Kashmir`, `Kashmir` → `Jammu & Kashmir`; `State of Sikkim` → `Sikkim`), filtered out non-Himalayan states, and enriched missing elevations via **Open-Meteo Copernicus 90m DEM** (`https://api.open-meteo.com/v1/elevation`), yielding **201 verified Himalayan records** (`data/himalayan_flora_observations.csv`).
2. **Botanical Reference Profiles (`data/himalayan_species_profiles.csv`):**
   - Cross-checked against **POWO (Kew)**, **India Flora Online (IISc)**, **Botanical Survey of India (BSI)**, and **India Biodiversity Portal**.

---

## Python Lab Notebook (Syllabus Mapping)

Open [`notebooks/blooming_himalayas_analysis.ipynb`](notebooks/blooming_himalayas_analysis.ipynb) to inspect the executed Python analysis covering **CO1–CO5 (Modules 1–5)**:
- **Module 1 (CO1):** CSV & JSON ingestion, raw GBIF missing-value audit, cleaning, and feature engineering.
- **Module 2 (CO2):** Pandas `merge()`, `groupby()`, `pivot_table()`, and `crosstab()`.
- **Module 3 (CO3):** NumPy vectorized elevation statistics (`mean`, `median`, `std`, `percentile`, normalization).
- **Module 4 (CO4):** Matplotlib & Seaborn subplots, Histogram + KDE, Boxplot, Heatmap, Linear Regression, Correlation Matrix, and Habitat Word Frequency chart.
- **Module 5 (CO5):** 2D PCA (`scikit-learn`), Interactive Plotly scatter, and Geographic spatial visualization.

---

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Deploying to Vercel / Netlify

1. Push this repository to GitHub.
2. Import the repository in **Vercel** or **Netlify**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add optional environment variables in your hosting dashboard (`VITE_DRIVE_UPLOAD_URL` for Google Drive contributions).

---

## Author

**Anannya Vyas**  
B.Tech CSE (AI & ML) · 2nd Year, 3rd Semester · NIELIT Deemed to be University  
GitHub: [Anannya-Vyas/BLLOMING-HIMALAYAS-](https://github.com/Anannya-Vyas/BLLOMING-HIMALAYAS-)
