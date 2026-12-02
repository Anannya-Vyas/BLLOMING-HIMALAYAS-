import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileAudio,
  Film,
  Image as ImageIcon,
  Lock,
  Mic,
  Send,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { HIMALAYAN_REGIONS } from '../data/floraData';
import { MAX_MEDIA_FILE_MB, submitPlantContribution } from '../utils/driveUpload';

function formatTimer(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ContributeSection() {
  const [mediaFiles, setMediaFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const [plantName, setPlantName] = useState('');
  const [region, setRegion] = useState('Uttarakhand');
  const [locationNote, setLocationNote] = useState('');
  const [elevationApproxM, setElevationApproxM] = useState('');
  const [contributorName, setContributorName] = useState('');
  const [textDescription, setTextDescription] = useState('');

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioMimeType, setAudioMimeType] = useState('');
  const [micError, setMicError] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(Boolean(SpeechRec));

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleFilesSelected = (fileList) => {
    setFormError('');
    setSubmitFeedback(null);
    const incoming = Array.from(fileList || []);
    const accepted = [];
    const rejected = [];

    incoming.forEach((file) => {
      const isMedia = file.type.startsWith('image/') || file.type.startsWith('video/');
      if (!isMedia) {
        rejected.push(`"${file.name}" is not a supported image or video.`);
        return;
      }
      if (file.size > MAX_MEDIA_FILE_MB * 1024 * 1024) {
        rejected.push(`"${file.name}" exceeds the ${MAX_MEDIA_FILE_MB} MB per-file upload limit.`);
        return;
      }
      accepted.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        kind: file.type.startsWith('video/') ? 'video' : 'image',
        previewUrl: URL.createObjectURL(file),
      });
    });

    if (rejected.length > 0) {
      setFormError(rejected.join(' '));
    }
    if (accepted.length > 0) {
      setMediaFiles((prev) => [...prev, ...accepted]);
    }
  };

  const removeMediaItem = (id) => {
    setMediaFiles((prev) => {
      const target = prev.find((m) => m.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((m) => m.id !== id);
    });
  };

  const startVoiceRecording = async () => {
    setMicError('');
    setFormError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Audio recording is not supported in this browser. Please type your description.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioMimeType(mime);
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = false;
          rec.lang = 'en-IN';
          rec.onresult = (evt) => {
            let finalText = '';
            for (let i = evt.resultIndex; i < evt.results.length; i++) {
              if (evt.results[i].isFinal) {
                finalText += evt.results[i][0].transcript + ' ';
              }
            }
            if (finalText.trim()) {
              setTextDescription((prev) =>
                prev ? `${prev.trim()} ${finalText.trim()}` : finalText.trim()
              );
            }
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // Live transcription is optional
        }
      }
    } catch {
      setMicError('Microphone permission was denied or no microphone was detected.');
    }
  };

  const stopVoiceRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const clearAudioRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl('');
    setAudioBlob(null);
    setAudioMimeType('');
    setRecordingSeconds(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitFeedback(null);

    if (mediaFiles.length === 0) {
      setFormError('Please upload at least one plant photo or video before submitting.');
      return;
    }
    if (!textDescription.trim() && !audioBlob) {
      setFormError('Please either write a short description or record a voice description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitPlantContribution({
        contributorName,
        plantName,
        region,
        locationNote,
        elevationApproxM,
        textDescription,
        mediaFiles,
        audioBlob,
        audioMimeType,
      });

      mediaFiles.forEach((m) => {
        if (m.previewUrl) URL.revokeObjectURL(m.previewUrl);
      });
      if (audioUrl) URL.revokeObjectURL(audioUrl);

      setSubmitFeedback({
        type: 'success',
        title: 'Sighting Received',
        message: result.message,
      });

      setMediaFiles([]);
      setPlantName('');
      setLocationNote('');
      setElevationApproxM('');
      setContributorName('');
      setTextDescription('');
      setAudioBlob(null);
      setAudioUrl('');
      setAudioMimeType('');
      setRecordingSeconds(0);
    } catch (err) {
      setSubmitFeedback({
        type: 'error',
        title: 'Submission Failed',
        message: err?.message || 'Unexpected error while submitting your sighting.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#426B4F]">
          Botanical Field Submissions
        </span>
        <h1 className="mt-1 font-editorial text-4xl font-bold text-[#163B2D] sm:text-5xl">
          Contribute a Sighting
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#163B2D]/78 sm:text-base">
          Share photographs or videos of Himalayan flowers and plants along with a written note or
          recorded voice description. Submissions are sent privately to the atlas curator for
          botanical review.
        </p>
      </div>

      {/* Private Submission Dropbox */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-[#C7D5C0] bg-white p-6 shadow-sm sm:p-8"
      >
        {/* 1. Drag & Drop Photo/Video Uploader */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
            1. Upload Plant Pictures or Videos *
          </label>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
              isDragging
                ? 'border-[#163B2D] bg-[#C7D5C0]/30'
                : 'border-[#C7D5C0] bg-[#F7F5EC]/60 hover:border-[#426B4F] hover:bg-[#F7F5EC]'
            }`}
          >
            <Upload className="h-8 w-8 text-[#426B4F]" />
            <p className="mt-3 text-sm font-semibold text-[#163B2D]">
              Drag &amp; drop plant photos or videos here, or click to browse
            </p>
            <p className="mt-1 text-xs text-[#163B2D]/65">
              Supports JPG, PNG, WebP, MP4, WebM, MOV (max {MAX_MEDIA_FILE_MB} MB per file)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
          </div>

          {mediaFiles.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {mediaFiles.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded-2xl border border-[#C7D5C0] bg-[#F7F5EC]"
                >
                  {item.kind === 'video' ? (
                    <video
                      src={item.previewUrl}
                      controls
                      className="h-40 w-full bg-black object-cover"
                    />
                  ) : (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-40 w-full object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]">
                    <span className="flex min-w-0 items-center gap-1.5 font-medium text-[#163B2D]">
                      {item.kind === 'video' ? (
                        <Film className="h-3.5 w-3.5 shrink-0 text-[#92745B]" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#426B4F]" />
                      )}
                      <span className="truncate">{item.file.name}</span>
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[#163B2D]/60">
                        {formatBytes(item.file.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMediaItem(item.id)}
                        aria-label={`Remove ${item.file.name}`}
                        className="rounded-full p-1 text-[#7a2e2e] hover:bg-[#DDA8A8]/35"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Specimen Details */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#163B2D]">
              Plant / Flower Name (if known)
            </label>
            <input
              type="text"
              value={plantName}
              onChange={(e) => setPlantName(e.target.value)}
              placeholder="e.g., Brahma Kamal, Blue Poppy, or Unknown"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3.5 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#163B2D]">
              Himalayan Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3.5 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            >
              {HIMALAYAN_REGIONS.map((reg) => (
                <option key={reg.id} value={reg.name}>
                  {reg.name}
                </option>
              ))}
              <option value="Other Himalayan Region">Other Himalayan Region</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#163B2D]">
              Location / Trail Note
            </label>
            <input
              type="text"
              value={locationNote}
              onChange={(e) => setLocationNote(e.target.value)}
              placeholder="e.g., Valley of Flowers trail, near stream"
              className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3.5 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#163B2D]">
                Elevation (m)
              </label>
              <input
                type="number"
                min="200"
                max="6500"
                value={elevationApproxM}
                onChange={(e) => setElevationApproxM(e.target.value)}
                placeholder="e.g., 3600"
                className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3.5 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#163B2D]">Your Name</label>
              <input
                type="text"
                value={contributorName}
                onChange={(e) => setContributorName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-[#C7D5C0] bg-[#F7F5EC]/60 px-3.5 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 3. Write OR Record Description */}
        <div className="space-y-4 rounded-2xl border border-[#C7D5C0]/80 bg-[#F7F5EC]/65 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#426B4F]">
              2. Write or Record a Description *
            </label>
            <span className="text-[11px] text-[#163B2D]/65">
              Provide text, a voice recording, or both
            </span>
          </div>

          <textarea
            rows={3}
            value={textDescription}
            onChange={(e) => setTextDescription(e.target.value)}
            placeholder="Describe petal color, leaf shape, habitat (rocky slope, forest floor, stream bank), or local name..."
            className="w-full rounded-xl border border-[#C7D5C0] bg-white px-3.5 py-2.5 text-sm text-[#163B2D] focus:border-[#426B4F] focus:outline-none"
          />

          <div className="rounded-xl border border-[#C7D5C0] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    isRecording
                      ? 'animate-pulse bg-[#C26D6D] text-white'
                      : 'bg-[#F7F5EC] text-[#163B2D]'
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#163B2D]">
                    {isRecording
                      ? `Recording Voice Description... (${formatTimer(recordingSeconds)})`
                      : audioBlob
                      ? `Voice Description Ready (${formatTimer(recordingSeconds)})`
                      : 'Record Voice Description'}
                  </p>
                  <p className="text-[11px] text-[#163B2D]/65">
                    {speechSupported
                      ? 'Records audio clip and appends live speech-to-text if available.'
                      : 'Records audio clip saved alongside your photo or video.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#163B2D] px-4 py-2 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
                  >
                    <Mic className="h-3.5 w-3.5 text-[#DDA8A8]" />
                    <span>{audioBlob ? 'Re-record' : 'Start Recording'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#9e3838] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7a2e2e]"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop Recording</span>
                  </button>
                )}

                {audioUrl && !isRecording && (
                  <button
                    type="button"
                    onClick={clearAudioRecording}
                    aria-label="Delete recorded audio"
                    className="rounded-full border border-[#C7D5C0] p-2 text-[#7a2e2e] hover:bg-[#DDA8A8]/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {micError && <p className="mt-2.5 text-xs text-[#7a2e2e]">{micError}</p>}

            {audioUrl && (
              <div className="mt-3 flex items-center gap-2 border-t border-[#C7D5C0]/50 pt-3">
                <FileAudio className="h-4 w-4 shrink-0 text-[#426B4F]" />
                <audio controls src={audioUrl} className="h-8 w-full" />
              </div>
            )}
          </div>
        </div>

        {formError && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#DDA8A8] bg-[#DDA8A8]/25 px-4 py-3 text-xs text-[#7a2e2e]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {submitFeedback && (
          <div
            className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs ${
              submitFeedback.type === 'success'
                ? 'border-[#426B4F]/40 bg-[#C7D5C0]/40 text-[#163B2D]'
                : 'border-[#DDA8A8] bg-[#DDA8A8]/25 text-[#7a2e2e]'
            }`}
          >
            {submitFeedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#163B2D]" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <p className="font-semibold">{submitFeedback.title}</p>
              <p className="mt-0.5 leading-relaxed">{submitFeedback.message}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
          <p className="flex items-center gap-1.5 text-[11px] text-[#163B2D]/65">
            <Lock className="h-3.5 w-3.5 text-[#426B4F]" />
            <span>Submissions are stored privately on the curator’s side and are not published publicly.</span>
          </p>

          <button
            type="submit"
            disabled={isSubmitting || isRecording}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#163B2D] px-7 py-3 text-sm font-semibold text-[#F7F5EC] shadow-md transition hover:bg-[#426B4F] disabled:opacity-50 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Sighting'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
