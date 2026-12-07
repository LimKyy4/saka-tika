// src/utils/speechEngine.js
// Vocal speech synthesis is disabled; only music, BGM, and SFX remain active.

export function getPhonetic(letter) {
  return String(letter || "").trim().toUpperCase();
}

export function speakLetter() {}

export function speakWord() {}

export function speakInstruction() {}
