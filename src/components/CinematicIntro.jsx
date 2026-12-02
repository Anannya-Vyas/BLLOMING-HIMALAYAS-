import React, { useEffect, useState } from 'react';
import { ArrowRight, Mountain, SkipForward } from 'lucide-react';

const PARTICLES = [
  { left: '14%', top: '68%', delay: '0s', size: 'h-1.5 w-1.5' },
  { left: '28%', top: '76%', delay: '1.6s', size: 'h-2 w-2' },
  { left: '44%', top: '64%', delay: '0.8s', size: 'h-1.5 w-1.5' },
  { left: '61%', top: '72%', delay: '2.4s', size: 'h-2 w-2' },
  { left: '76%', top: '66%', delay: '1.1s', size: 'h-1.5 w-1.5' },
  { left: '86%', top: '78%', delay: '3.0s', size: 'h-1.5 w-1.5' },
];

export default function CinematicIntro({ onEnter }) {
  const [stage, setStage] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (prefersReduced) {
      setStage(4);
      return;
    }

    // Staged 5.5-second reveal sequence
    const timers = [
      setTimeout(() => setStage(1), 500),  // Mist & golden dawn glow
      setTimeout(() => setStage(2), 1800), // Title fades in
      setTimeout(() => setStage(3), 3100), // Subtitle fades in
      setTimeout(() => setStage(4), 4500), // Enter button appears
    ];

    return () => timers.forEach(clearTimeout);
  }, []);

  const handleComplete = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => {
      onEnter();
    }, 550);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Blooming Himalayas Cinematic Introduction"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#0D231A] text-[#F7F5EC] transition-opacity duration-500 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Background Himalayan Landscape */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-himalayas.jpg"
          alt="Atmospheric Himalayan peaks and alpine meadows at dawn"
          className={`h-full w-full object-cover transition-all duration-[3500ms] ease-out ${
            stage >= 1 ? 'scale-105 opacity-75' : 'scale-110 opacity-35'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D231A]/80 via-[#163B2D]/45 to-[#0D231A]/90" />
      </div>

      {/* Golden Dawn Light Behind Mountain Peaks */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-[22%] mx-auto h-72 w-[70vw] max-w-3xl rounded-full bg-amber-200/20 blur-3xl transition-opacity duration-[2600ms] ${
          stage >= 1 ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Moving Mist Layers */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-[2200ms] ${
          stage >= 1 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="animate-mist absolute -left-16 top-[28%] h-48 w-[120%] rounded-full bg-gradient-to-r from-transparent via-[#F7F5EC]/18 to-transparent blur-2xl" />
        <div
          className="animate-mist absolute -left-10 bottom-[16%] h-56 w-[115%] rounded-full bg-gradient-to-r from-transparent via-[#C7D5C0]/16 to-transparent blur-3xl"
          style={{ animationDelay: '-6s' }}
        />
      </div>

      {/* Subtle Mountain Contour SVG */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 h-44 w-full opacity-25"
        aria-hidden="true"
      >
        <path
          d="M0,256 C240,180 420,280 720,190 C1020,100 1200,240 1440,170 L1440,320 L0,320 Z"
          fill="none"
          stroke="#C7D5C0"
          strokeWidth="1.2"
        />
        <path
          d="M0,290 C300,220 560,310 860,235 C1120,170 1280,275 1440,220"
          fill="none"
          stroke="#DDA8A8"
          strokeWidth="0.9"
          strokeDasharray="6 6"
        />
      </svg>

      {/* Floating Pollen / Dew Particles */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`animate-particle absolute rounded-full bg-[#F7F5EC]/60 ${p.size}`}
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
          />
        ))}
      </div>

      {/* Swaying Foreground Botanical Silhouettes */}
      <div className="pointer-events-none absolute bottom-0 left-6 hidden opacity-45 sm:block" aria-hidden="true">
        <svg width="110" height="140" viewBox="0 0 110 140" className="animate-sway">
          <path d="M55,140 Q52,80 35,30" stroke="#C7D5C0" strokeWidth="2" fill="none" />
          <ellipse cx="35" cy="28" rx="10" ry="16" fill="#DDA8A8" fillOpacity="0.65" />
          <path d="M55,140 Q68,90 84,50" stroke="#C7D5C0" strokeWidth="1.6" fill="none" />
          <circle cx="84" cy="48" r="8" fill="#C7D5C0" fillOpacity="0.6" />
        </svg>
      </div>

      {/* Top Bar: Skip Intro */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#C7D5C0]/90">
          <Mountain className="h-4 w-4 text-[#DDA8A8]" />
          <span>Himalayan Botanical Sanctuary</span>
        </div>
        <button
          type="button"
          onClick={handleComplete}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D5C0]/40 bg-[#163B2D]/70 px-4 py-1.5 text-xs font-semibold text-[#F7F5EC] backdrop-blur-sm transition hover:border-[#F7F5EC] hover:bg-[#426B4F]"
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Editorial Reveal */}
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.28em] text-[#C7D5C0] transition-all duration-1000 ${
            stage >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          An Interactive Digital Atlas of Himalayan Flora
        </p>

        <h1
          className={`mt-4 font-editorial text-5xl font-bold tracking-wide text-[#F7F5EC] drop-shadow-lg transition-all duration-1000 sm:text-7xl ${
            stage >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          BLOOMING HIMALAYAS
        </h1>

        <p
          className={`mt-5 font-editorial text-2xl italic text-[#DDA8A8] transition-all duration-1000 sm:text-3xl ${
            stage >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
        >
          “A journey through the living poetry of the Himalayas.”
        </p>

        <div
          className={`mt-10 transition-all duration-1000 ${
            stage >= 4 ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={handleComplete}
            className="inline-flex items-center gap-3 rounded-full border border-[#C7D5C0]/60 bg-[#F7F5EC] px-8 py-3.5 text-sm font-bold tracking-[0.14em] text-[#163B2D] shadow-2xl transition hover:scale-105 hover:bg-[#C7D5C0]"
          >
            <span>ENTER THE HIMALAYAS</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom Progress Indicator */}
      <div className="relative z-10 flex items-center justify-center gap-2 pb-8">
        {[1, 2, 3, 4].map((dot) => (
          <span
            key={dot}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              stage >= dot ? 'w-7 bg-[#DDA8A8]' : 'w-2 bg-[#C7D5C0]/35'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
