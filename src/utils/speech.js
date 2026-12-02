export const SPECIES_PRONUNCIATIONS = {
  'saussurea-obvallata': 'saw-SUR-ee-uh ob-val-LAH-tuh',
  'meconopsis-grandis': 'mek-oh-NOP-sis GRAN-dis',
  'rhododendron-arboreum': 'roh-doh-DEN-dron ar-BOR-ee-um',
  'primula-denticulata': 'PRIM-yoo-luh den-tik-yoo-LAH-tuh',
  'arisaema-jacquemontii': 'ar-uh-SEE-muh zhak-MON-tee-eye',
  'leontopodium-himalayanum': 'lee-on-toh-POH-dee-um him-uh-lay-AH-num',
  'fritillaria-roylei': 'frih-til-LAIR-ee-uh ROY-lee-eye',
  'impatiens-glandulifera': 'im-PAY-shunz glan-dyoo-LIF-er-uh',
};

export function stripMarkdownForSpeech(text) {
  return String(text || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[•\-]\s*/gm, '')
    .replace(/\n+/g, '. ')
    .trim();
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(rawText, { rate = 0.92, pitch = 1.0, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported()) {
    onError?.('Voice synthesis is not supported in this browser.');
    return false;
  }

  const clean = stripMarkdownForSpeech(rawText);
  if (!clean) return false;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = 'en-IN';
  utterance.rate = rate;
  utterance.pitch = pitch;

  const voices = window.speechSynthesis.getVoices?.() || [];
  const preferred =
    voices.find((v) => v.lang?.startsWith('en-IN')) ||
    voices.find((v) => v.lang?.startsWith('en-GB')) ||
    voices.find((v) => v.lang?.startsWith('en'));
  if (preferred) {
    utterance.voice = preferred;
  }

  if (onEnd) utterance.onend = onEnd;
  if (onError) utterance.onerror = () => onError('Could not play voice output.');

  window.speechSynthesis.speak(utterance);
  return true;
}

export function pronounceFlowerName(commonName, scientificName) {
  const spoken = scientificName
    ? `${commonName}. Scientific name: ${scientificName}.`
    : commonName;
  return speakText(spoken, { rate: 0.84, pitch: 1.0 });
}
