import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { SPECIES_CATALOG } from './data/floraData';
import Navbar from './components/Navbar';
import CinematicIntro from './components/CinematicIntro';
import HomeSection from './components/HomeSection';
import FloraAtlas from './components/FloraAtlas';
import GeoExplorer from './components/GeoExplorer';
import DataObservatory from './components/DataObservatory';
import BloomCalendar from './components/BloomCalendar';
import BehindTheAtlas from './components/BehindTheAtlas';
import ContributeSection from './components/ContributeSection';
import FloraChatbot from './components/FloraChatbot';
import SoundscapePlayer from './components/SoundscapePlayer';

const INTRO_SEEN_KEY = 'bh_intro_seen';

function shouldShowIntroInitially() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => shouldShowIntroInitially());
  const [activeSection, setActiveSection] = useState('home');
  const [selectedSpecies, setSelectedSpecies] = useState(null);
  const [mapSpeciesFilter, setMapSpeciesFilter] = useState('All');
  const [chatOpen, setChatOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState('');

  const handleDismissIntro = () => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore sessionStorage restrictions
    }
  };

  const handleNavigate = (section) => {
    setActiveSection(section);
    if (section !== 'atlas') {
      setSelectedSpecies(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSpecies = (species) => {
    setSelectedSpecies(species);
    setActiveSection('atlas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSpeciesById = (speciesId) => {
    const found = SPECIES_CATALOG.find((s) => s.species_id === speciesId);
    if (found) {
      handleSelectSpecies(found);
    }
  };

  const handleLocateOnMap = (speciesId) => {
    setMapSpeciesFilter(speciesId);
    setSelectedSpecies(null);
    setActiveSection('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskFlora = (promptText) => {
    setQueuedPrompt(promptText);
    setChatOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EC] text-[#163B2D] topo-pattern">
      {showIntro && <CinematicIntro onEnter={handleDismissIntro} />}

      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenChat={() => setChatOpen(true)}
      />

      <main key={activeSection} className="flex-1 animate-page-in">
        {activeSection === 'home' && (
          <HomeSection
            onNavigate={handleNavigate}
            onSelectSpecies={handleSelectSpecies}
            onOpenChat={() => setChatOpen(true)}
          />
        )}

        {activeSection === 'atlas' && (
          <FloraAtlas
            selectedSpecies={selectedSpecies}
            onSelectSpecies={setSelectedSpecies}
            onLocateOnMap={handleLocateOnMap}
            onAskFlora={handleAskFlora}
          />
        )}

        {activeSection === 'map' && (
          <GeoExplorer
            initialSpeciesFilter={mapSpeciesFilter}
            onSelectSpeciesById={handleSelectSpeciesById}
          />
        )}

        {activeSection === 'observatory' && (
          <DataObservatory onSelectSpeciesById={handleSelectSpeciesById} />
        )}

        {activeSection === 'calendar' && (
          <BloomCalendar onSelectSpecies={handleSelectSpecies} />
        )}

        {activeSection === 'contribute' && <ContributeSection />}

        {activeSection === 'about' && <BehindTheAtlas onNavigate={handleNavigate} />}
      </main>

      <footer className="mt-12 border-t border-[#C7D5C0] bg-[#163B2D] text-[#F7F5EC] pb-20 sm:pb-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#426B4F] text-[#F7F5EC]">
              <Compass className="h-5 w-5 text-[#C7D5C0]" />
            </span>
            <div>
              <p className="font-editorial text-xl font-bold leading-none">Blooming Himalayas</p>
              <p className="mt-1 text-xs text-[#C7D5C0]">
                Interactive Digital Atlas of Himalayan Flora · Data Analytics &amp; Visualization
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#C7D5C0]">
            {[
              { id: 'home', label: 'Home' },
              { id: 'atlas', label: 'Flora Atlas' },
              { id: 'map', label: 'Geo Explorer' },
              { id: 'observatory', label: 'Data Observatory' },
              { id: 'calendar', label: 'Bloom Calendar' },
              { id: 'contribute', label: 'Contribute' },
              { id: 'about', label: 'About' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className="hover:text-white hover:underline"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="text-[#DDA8A8] hover:text-white hover:underline"
            >
              Replay Intro
            </button>
          </div>

          <p className="max-w-xs text-[11px] leading-relaxed text-[#C7D5C0]/80">
            Botanical references verified via POWO, India Flora Online, BSI &amp; GBIF. Map
            localities are labelled illustrative records for academic visualization.
          </p>
        </div>
      </footer>

      <SoundscapePlayer />

      <FloraChatbot
        isOpen={chatOpen}
        onToggle={setChatOpen}
        queuedPrompt={queuedPrompt}
        onClearQueuedPrompt={() => setQueuedPrompt('')}
        onSelectSpeciesById={handleSelectSpeciesById}
      />
    </div>
  );
}
