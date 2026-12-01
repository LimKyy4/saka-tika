// src/utils/speechEngine.js
// Standard Indonesian (Bahasa Indonesia Baku) speech synthesis engine.
// ZERO EMOJIS anywhere in this file.

function normalizeWordForSpeech(word) {
  const cleaned = String(word || "").trim();
  if (!cleaned) return "";
  return cleaned.toLowerCase();
}

/**
 * Returns an Indonesian voice (id-ID / id / in-ID / Google Bahasa Indonesia).
 * When offline, prefers localService Indonesian voices if available.
 * Returns null if none is listed so utter.lang = "id-ID" handles selection without forcing English.
 */
function getIndonesianVoice(preferLocal = false) {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const indonesianVoices = voices.filter((v) => {
    const lang = String(v.lang || "").toLowerCase().replace("_", "-");
    const name = String(v.name || "");
    return (
      lang === "id" ||
      lang === "id-id" ||
      lang.startsWith("id-") ||
      lang === "in" ||
      lang === "in-id" ||
      lang.startsWith("in-") ||
      /indonesia/i.test(name)
    );
  });

  if (indonesianVoices.length === 0) return null;

  const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
  if (preferLocal || isOffline) {
    const localId = indonesianVoices.find((v) => v.localService);
    if (localId) return localId;
  }

  return (
    indonesianVoices.find((v) => /google.*indonesia/i.test(v.name || "")) ||
    indonesianVoices.find((v) => String(v.lang || "").toLowerCase().replace("_", "-") === "id-id") ||
    indonesianVoices[0]
  );
}

function speak(text, retryLocal = false) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const spoken = String(text || "").trim();
  if (!spoken) return;

  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = "id-ID";
    utter.pitch = 1.0;
    utter.rate = 0.95;
    utter.volume = 1;
    const voice = getIndonesianVoice(retryLocal);
    if (voice) utter.voice = voice;

    utter.onerror = () => {
      if (!retryLocal) {
        const localFallback = getIndonesianVoice(true);
        if (localFallback && localFallback !== voice) {
          speak(spoken, true);
        }
      }
    };

    synth.speak(utter);
  } catch {
    // Ignore speech errors gracefully
  }
}

export function getPhonetic(letter) {
  return String(letter || "").trim().toUpperCase();
}

/**
 * Speak the letter in standard Bahasa Indonesia baku ("Huruf A", "Huruf B", ...).
 */
export function speakLetter(param) {
  const rawLetter = typeof param === "string" ? param : param?.letter;
  const letter = String(rawLetter || "").trim().toUpperCase();
  if (letter) {
    speak(`Huruf ${letter}`);
  }
}

/**
 * Speak the letter + word in standard Bahasa Indonesia baku ("Huruf A, Apel" / "A, untuk apel").
 */
export function speakWord(param) {
  if (typeof param === "string") {
    speak(normalizeWordForSpeech(param));
  } else if (param && param.word) {
    const letter = param.letter ? String(param.letter).trim().toUpperCase() : "";
    const spokenWord = normalizeWordForSpeech(param.word);
    if (letter) {
      speak(`Huruf ${letter}, ${spokenWord}`);
    } else {
      speak(spokenWord);
    }
  }
}

/**
 * Speak any custom Indonesian instruction text.
 */
export function speakInstruction(text) {
  speak(text);
}

// Pre-warm voices list
if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener(
      "voiceschanged",
      () => {
        window.speechSynthesis?.getVoices();
      },
      { once: true }
    );
  }
}
