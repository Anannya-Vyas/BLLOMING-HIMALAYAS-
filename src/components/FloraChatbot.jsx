import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { askSharcoAssistant, STARTER_QUESTIONS } from '../utils/floraChat';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../utils/speech';

function FormattedSharcoMessage({ text }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
        return (
          <p key={i}>
            {parts.map((part, j) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={j} className="font-semibold text-[#163B2D]">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('*') && part.endsWith('*')) {
                return (
                  <em key={j} className="italic text-[#92745B]">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              if (part.startsWith('`') && part.endsWith('`')) {
                return (
                  <code key={j} className="rounded bg-[#C7D5C0]/40 px-1 font-mono text-[11px]">
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <React.Fragment key={j}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function FloraChatbot({
  isOpen,
  onToggle,
  queuedPrompt,
  onClearQueuedPrompt,
  onSelectSpeciesById,
}) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'sharco',
      text:
        'Hello! I am **Sharco**, your voice-enabled botanical and data-science assistant for *Blooming Himalayas*. Tap the **microphone** to ask me a question out loud—or type below—and I can speak my answer back to you.',
      mode: 'Sharco · Botanical Assistant',
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [speechRecSupported, setSpeechRecSupported] = useState(false);

  const recognitionRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechRecSupported(Boolean(SpeechRec));
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const speakMessage = (msgId, text) => {
    if (speakingMsgId === msgId) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    setSpeakingMsgId(msgId);
    const ok = speakText(text, {
      rate: 0.94,
      onEnd: () => setSpeakingMsgId(null),
      onError: () => setSpeakingMsgId(null),
    });
    if (!ok) setSpeakingMsgId(null);
  };

  const handleSend = async (customText, forceSpeak = false) => {
    const query = (customText ?? input).trim();
    if (!query || isThinking) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setVoiceNote('');
    setIsThinking(true);

    try {
      const reply = await askSharcoAssistant(query);
      const replyId = `sharco-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          sender: 'sharco',
          text: reply.text,
          relatedSpeciesId: reply.relatedSpeciesId,
          mode: reply.mode,
        },
      ]);

      if ((autoSpeak || forceSpeak) && isSpeechSynthesisSupported()) {
        speakMessage(replyId, reply.text);
      }
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if (isOpen && queuedPrompt) {
      handleSend(queuedPrompt);
      onClearQueuedPrompt();
    }
  }, [isOpen, queuedPrompt]);

  const toggleVoiceInput = () => {
    setVoiceNote('');
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote('Voice recognition is supported in Chrome / Edge browsers.');
      return;
    }

    try {
      stopSpeaking();
      setSpeakingMsgId(null);
      const rec = new SpeechRec();
      rec.lang = 'en-IN';
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setVoiceNote('Listening... speak your botanical question.');
      };

      rec.onresult = (event) => {
        let transcript = '';
        let isFinal = false;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
          if (event.results[i].isFinal) isFinal = true;
        }
        setInput(transcript);
        if (isFinal && transcript.trim()) {
          setIsListening(false);
          handleSend(transcript.trim(), true);
        }
      };

      rec.onerror = (evt) => {
        setIsListening(false);
        setVoiceNote(
          evt.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access or type below.'
            : 'Could not hear clearly. Try speaking again or typing below.'
        );
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceNote('Unable to start microphone in this browser.');
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open Sharco voice botanical AI assistant"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full border border-[#C7D5C0]/60 bg-[#163B2D] px-5 py-3.5 text-sm font-semibold text-[#F7F5EC] shadow-2xl transition hover:scale-105 hover:bg-[#426B4F]"
        >
          <Sparkles className="h-4 w-4 text-[#DDA8A8]" />
          <span>Sharco AI</span>
          <Mic className="h-3.5 w-3.5 text-[#C7D5C0]" />
        </button>
      )}

      {/* Chatbot Drawer */}
      {isOpen && (
        <aside
          aria-label="Sharco Voice & Botanical AI Assistant"
          className="fixed bottom-4 right-4 z-50 flex h-[600px] max-h-[86vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-[#C7D5C0] bg-[#F7F5EC] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#163B2D] px-5 py-4 text-[#F7F5EC]">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#426B4F] text-[#F7F5EC]">
                <Bot className="h-5 w-5 text-[#DDA8A8]" />
              </span>
              <div>
                <h2 className="font-editorial text-xl font-bold leading-none">Sharco</h2>
                <p className="mt-0.5 text-[11px] text-[#C7D5C0]">
                  Voice-enabled Himalayan biodiversity guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setSpeakingMsgId(null);
                  setAutoSpeak((prev) => !prev);
                }}
                title={autoSpeak ? 'Auto-speak replies: ON' : 'Auto-speak replies: OFF'}
                aria-label="Toggle audible replies"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                  autoSpeak
                    ? 'bg-[#426B4F] text-[#F7F5EC]'
                    : 'bg-white/10 text-[#C7D5C0]'
                }`}
              >
                {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{autoSpeak ? 'Voice On' : 'Muted'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSpeakingMsgId(null);
                  onToggle(false);
                }}
                aria-label="Close Sharco assistant"
                className="rounded-full p-1.5 text-[#C7D5C0] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Dedicated Voice Interaction Strip */}
          <div className="flex items-center justify-between gap-3 border-b border-[#C7D5C0]/70 bg-white/85 px-4 py-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#163B2D]">
                {isListening ? 'Listening to your voice...' : 'Talk to Sharco Hands-Free'}
              </p>
              <p className="truncate text-[10px] text-[#426B4F]">
                {voiceNote ||
                  (speechRecSupported
                    ? 'Tap Talk, ask any question, and hear Sharco respond.'
                    : 'Use Chrome/Edge for voice input, or click Listen on any reply.')}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isListening
                  ? 'animate-pulse bg-[#9e3838] text-white'
                  : 'bg-[#163B2D] text-[#F7F5EC] hover:bg-[#426B4F]'
              }`}
            >
              {isListening ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-[#DDA8A8]" />
                  <span>Talk</span>
                </>
              )}
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#163B2D] text-[#F7F5EC]'
                      : 'border border-[#C7D5C0] bg-white text-[#163B2D]'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <p className="text-xs leading-relaxed">{msg.text}</p>
                  ) : (
                    <>
                      <FormattedSharcoMessage text={msg.text} />
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => speakMessage(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-2.5 py-1 text-[10px] font-semibold text-[#163B2D] transition hover:border-[#426B4F]"
                        >
                          {speakingMsgId === msg.id ? (
                            <>
                              <VolumeX className="h-3 w-3 text-[#9e3838]" />
                              <span>Stop Audio</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3 w-3 text-[#426B4F]" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>

                        {msg.relatedSpeciesId && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSpeciesById(msg.relatedSpeciesId);
                              onToggle(false);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-2.5 py-1 text-[10px] font-semibold text-[#163B2D] hover:border-[#426B4F]"
                          >
                            <span>Open Profile</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      {msg.mode && (
                        <p className="mt-1.5 text-[10px] font-medium text-[#426B4F]/80">
                          {msg.mode}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#C7D5C0] bg-white px-4 py-2.5 text-xs text-[#426B4F]">
                  Sharco is consulting the botanical archive...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggested Starters */}
          <div className="border-t border-[#C7D5C0]/60 bg-white/80 px-3 py-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="shrink-0 rounded-full border border-[#C7D5C0] bg-[#F7F5EC] px-3 py-1 text-[11px] font-medium text-[#163B2D] transition hover:border-[#426B4F] hover:bg-[#C7D5C0]/40"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input + Disclaimer */}
          <div className="border-t border-[#C7D5C0] bg-white p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-label={isListening ? 'Stop voice input' : 'Record voice question for Sharco'}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                  isListening
                    ? 'border-[#9e3838] bg-[#9e3838] text-white'
                    : 'border-[#C7D5C0] bg-[#F7F5EC] text-[#163B2D] hover:border-[#426B4F]'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Sharco or tap the mic to speak..."
                aria-label="Ask Sharco a question"
                className="flex-1 rounded-full border border-[#C7D5C0] bg-[#F7F5EC]/70 px-4 py-2 text-xs text-[#163B2D] placeholder:text-[#163B2D]/45 focus:border-[#426B4F] focus:bg-white focus:outline-none"
              />

              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                aria-label="Send question to Sharco"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#163B2D] text-[#F7F5EC] transition hover:bg-[#426B4F] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            <p className="mt-2 text-center text-[10px] text-[#163B2D]/60">
              Sharco is an educational botanical assistant and is not a substitute for expert
              botanical identification.
            </p>
          </div>
        </aside>
      )}
    </>
  );
}
