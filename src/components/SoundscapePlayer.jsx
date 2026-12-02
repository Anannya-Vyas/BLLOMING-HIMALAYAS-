import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Music,
  Pause,
  Play,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SOUNDSCAPE_TRACKS } from '../utils/soundscapes';

const STORAGE_PREFS_KEY = 'bh_soundscape_prefs_v2';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return { trackId: SOUNDSCAPE_TRACKS[0].id, volume: 0.55, muted: false };
    const parsed = JSON.parse(raw);
    return {
      trackId: parsed.trackId || SOUNDSCAPE_TRACKS[0].id,
      volume: typeof parsed.volume === 'number' ? parsed.volume : 0.55,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { trackId: SOUNDSCAPE_TRACKS[0].id, volume: 0.55, muted: false };
  }
}

export default function SoundscapePlayer() {
  const initial = loadPrefs();
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); // Always OFF by default
  const [trackId, setTrackId] = useState(initial.trackId);
  const [customTrack, setCustomTrack] = useState(null);
  const [volume, setVolume] = useState(initial.volume);
  const [muted, setMuted] = useState(initial.muted);
  const [audioError, setAudioError] = useState('');

  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  const activeTrack =
    trackId === 'custom' && customTrack
      ? customTrack
      : SOUNDSCAPE_TRACKS.find((t) => t.id === trackId) || SOUNDSCAPE_TRACKS[0];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
      audioRef.current.muted = muted;
    }
    try {
      const persistId = trackId === 'custom' ? SOUNDSCAPE_TRACKS[0].id : trackId;
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify({ trackId: persistId, volume, muted }));
    } catch {
      // ignore storage issues
    }
  }, [trackId, volume, muted]);

  const togglePlayback = async () => {
    setAudioError('');
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      audio.volume = muted ? 0 : volume;
      await audio.play();
      setIsPlaying(true);
    } catch {
      setAudioError('Unable to start playback. Click Play again or choose another track.');
      setIsPlaying(false);
    }
  };

  const handleSelectTrack = async (newId) => {
    setAudioError('');
    setTrackId(newId);

    if (isPlaying && audioRef.current) {
      setTimeout(async () => {
        try {
          audioRef.current.currentTime = 0;
          await audioRef.current.play();
        } catch {
          setIsPlaying(false);
        }
      }, 40);
    }
  };

  const handleCustomAudioUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioError('');
    if (customTrack?.src) URL.revokeObjectURL(customTrack.src);
    const objectUrl = URL.createObjectURL(file);
    setCustomTrack({
      id: 'custom',
      title: file.name.replace(/\.[^/.]+$/, ''),
      category: 'Your Local Audio',
      description: 'Custom folk or ambient track loaded from your device.',
      src: objectUrl,
      credit: 'Local user file',
    });
    setTrackId('custom');
    setTimeout(async () => {
      if (audioRef.current) {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    }, 60);
    e.target.value = '';
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-6.5rem)] sm:max-w-xs">
      <audio
        ref={audioRef}
        src={activeTrack.src}
        loop
        preload="none"
        onError={() => {
          setAudioError('Audio file could not be loaded.');
          setIsPlaying(false);
        }}
      />

      {/* Expanded Soundscape Drawer */}
      {expanded && (
        <div className="mb-2.5 overflow-hidden rounded-3xl border border-[#C7D5C0] bg-[#F7F5EC]/96 shadow-2xl backdrop-blur-md">
          <div className="bg-[#163B2D] px-4 py-3.5 text-[#F7F5EC]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C7D5C0]">
                  Himalayan Soundscapes
                </p>
                <p className="font-editorial text-lg italic text-[#DDA8A8]">
                  Listen to the silence of the mountains.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse soundscape player"
                className="rounded-full p-1 text-[#C7D5C0] hover:bg-white/10"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3 p-4">
            {/* Track Selector */}
            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
              {SOUNDSCAPE_TRACKS.map((track) => {
                const selected = track.id === trackId;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
                    className={`w-full rounded-2xl border px-3 py-2 text-left transition ${
                      selected
                        ? 'border-[#163B2D] bg-[#163B2D] text-[#F7F5EC]'
                        : 'border-[#C7D5C0] bg-white text-[#163B2D] hover:border-[#426B4F]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold">{track.title}</span>
                      <span
                        className={`shrink-0 text-[10px] ${
                          selected ? 'text-[#DDA8A8]' : 'text-[#426B4F]'
                        }`}
                      >
                        {track.category}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-[10px] leading-snug ${
                        selected ? 'text-[#C7D5C0]' : 'text-[#163B2D]/70'
                      }`}
                    >
                      {track.description}
                    </p>
                  </button>
                );
              })}

              {customTrack && (
                <button
                  type="button"
                  onClick={() => handleSelectTrack('custom')}
                  className={`w-full rounded-2xl border px-3 py-2 text-left transition ${
                    trackId === 'custom'
                      ? 'border-[#163B2D] bg-[#163B2D] text-[#F7F5EC]'
                      : 'border-[#C7D5C0] bg-white text-[#163B2D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-xs font-semibold">
                      <Music className="h-3 w-3" />
                      {customTrack.title}
                    </span>
                    <span className="text-[10px] text-[#DDA8A8]">Custom</span>
                  </div>
                </button>
              )}
            </div>

            {/* Load Custom Local Folk Track */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#426B4F]/50 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-[#163B2D] transition hover:border-[#163B2D] hover:bg-white"
            >
              <Upload className="h-3 w-3 text-[#426B4F]" />
              <span>Play Your Own Folk / Ambient MP3</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleCustomAudioUpload}
              className="hidden"
            />

            {/* Volume & Mute Row */}
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#C7D5C0] bg-white px-3 py-2">
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute soundscape' : 'Mute soundscape'}
                className="rounded-full p-1 text-[#163B2D] hover:bg-[#F7F5EC]"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4 text-[#92745B]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#426B4F]" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setVolume(v);
                  if (v > 0 && muted) setMuted(false);
                }}
                aria-label="Soundscape volume"
                className="h-1.5 flex-1 cursor-pointer accent-[#163B2D]"
              />
              <span className="w-8 text-right font-mono text-[10px] text-[#163B2D]/75">
                {muted ? '0%' : `${Math.round(volume * 100)}%`}
              </span>
            </div>

            {audioError && <p className="text-[11px] text-[#7a2e2e]">{audioError}</p>}

            <p className="text-center text-[10px] leading-snug text-[#163B2D]/65">
              Credit: {activeTrack.credit}
            </p>
          </div>
        </div>
      )}

      {/* Compact Floating Corner Pill */}
      <div className="flex items-center gap-1.5 rounded-full border border-[#C7D5C0] bg-[#F7F5EC]/95 p-1.5 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Pause Himalayan Soundscape' : 'Play Himalayan Soundscape'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#163B2D] text-[#F7F5EC] transition hover:bg-[#426B4F]"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 items-center gap-2 px-2 text-left"
          aria-label="Open Himalayan Soundscapes controls"
        >
          <div className="min-w-0">
            <span className="block truncate text-[11px] font-semibold text-[#163B2D]">
              {activeTrack.title}
            </span>
            <span className="block truncate text-[10px] text-[#426B4F]">
              {isPlaying ? (muted ? 'Muted' : 'Playing · Folk & Nature') : 'Soundscapes · Off'}
            </span>
          </div>

          {isPlaying && !muted ? (
            <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
              <span className="animate-eq h-3 w-0.5 rounded-full bg-[#426B4F]" />
              <span
                className="animate-eq h-3.5 w-0.5 rounded-full bg-[#163B2D]"
                style={{ animationDelay: '0.2s' }}
              />
              <span
                className="animate-eq h-2.5 w-0.5 rounded-full bg-[#92745B]"
                style={{ animationDelay: '0.4s' }}
              />
            </span>
          ) : (
            <Headphones className="h-3.5 w-3.5 shrink-0 text-[#92745B]" />
          )}

          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#163B2D]/60" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#163B2D]/60" />
          )}
        </button>
      </div>
    </div>
  );
}
