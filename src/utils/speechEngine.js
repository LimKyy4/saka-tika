// src/utils/speechEngine.js
// Studio voice narrator engine powered by Howler and pre-generated Indonesian MP3 clips.

import { Howl } from "howler";
import { ALPHABET_DATA } from "../data/masterDataset.js";

const VOICE_BASE = "/audio/voice";
const VOICE_VOLUME = 0.96;

const MODULE_SLUGS = {
  mengenal: "mengenal-huruf",
  "/mengenal-huruf": "mengenal-huruf",
  "mengenal-huruf": "mengenal-huruf",
  menulis: "menulis-huruf",
  "/menulis-huruf": "menulis-huruf",
  "menulis-huruf": "menulis-huruf",
  temukan: "temukan-huruf",
  "/temukan-huruf": "temukan-huruf",
  "temukan-huruf": "temukan-huruf",
  mengetik: "mengetik-huruf",
  "/mengetik-huruf": "mengetik-huruf",
  "/mengetik": "mengetik-huruf",
  "mengetik-huruf": "mengetik-huruf",
  melengkapi: "melengkapi-kata",
  "/melengkapi-kata": "melengkapi-kata",
  "melengkapi-kata": "melengkapi-kata",
};

const CORRECT_CLIPS = [
  `${VOICE_BASE}/feedback/correct-1.mp3`,
  `${VOICE_BASE}/feedback/correct-2.mp3`,
  `${VOICE_BASE}/feedback/correct-3.mp3`,
];

const RETRY_CLIPS = [
  `${VOICE_BASE}/feedback/retry-1.mp3`,
  `${VOICE_BASE}/feedback/retry-2.mp3`,
];

const howlCache = new Map();
let activeHowl = null;
let activePlayId = 0;
let lastCorrectIdx = -1;
let lastRetryIdx = -1;

let isVoiceEnabled = () => true;
let onSpeakingChange = () => {};

function setSpeaking(speaking) {
  try {
    onSpeakingChange(Boolean(speaking));
  } catch {
    // Ignore listener errors
  }
}

export function configureVoice({ isEnabled, onSpeaking }) {
  if (typeof isEnabled === "function") isVoiceEnabled = isEnabled;
  if (typeof onSpeaking === "function") onSpeakingChange = onSpeaking;
}

export function stopVoice() {
  activePlayId += 1;
  if (activeHowl) {
    try {
      activeHowl.stop();
    } catch {
      // Ignore teardown errors
    }
    activeHowl = null;
  }
  setSpeaking(false);
}

function getOrCreateHowl(src) {
  let howl = howlCache.get(src);
  if (!howl) {
    howl = new Howl({
      src: [src],
      html5: false,
      preload: true,
      volume: VOICE_VOLUME,
    });
    howlCache.set(src, howl);
  }
  return howl;
}

function playVoiceFile(src) {
  if (!src || !isVoiceEnabled()) return;

  stopVoice();
  const myPlayId = activePlayId;

  let howl;
  try {
    howl = getOrCreateHowl(src);
  } catch {
    return;
  }

  activeHowl = howl;
  setSpeaking(true);

  const finish = () => {
    if (activePlayId !== myPlayId) return;
    activeHowl = null;
    setSpeaking(false);
  };

  howl.off("end");
  howl.off("loaderror");
  howl.off("playerror");
  howl.once("end", finish);
  howl.once("loaderror", finish);
  howl.once("playerror", () => {
    if (activePlayId !== myPlayId) return;
    finish();
  });

  try {
    howl.volume(VOICE_VOLUME);
    howl.play();
  } catch {
    finish();
  }
}

function pickRandomIndex(length, lastIdx) {
  if (length <= 1) return 0;
  let idx = Math.floor(Math.random() * length);
  if (idx === lastIdx) idx = (idx + 1) % length;
  return idx;
}

export function getPhonetic(letter) {
  const key = String(letter || "").trim().toUpperCase();
  const found = ALPHABET_DATA.find((item) => item.letter === key);
  return found ? found.phonetic : key;
}

export function speakHomeIntro() {
  playVoiceFile(`${VOICE_BASE}/home-play.mp3`);
}

export function speakModuleName(routeOrId) {
  const slug = MODULE_SLUGS[String(routeOrId || "").trim().toLowerCase()];
  if (!slug) return;
  playVoiceFile(`${VOICE_BASE}/modules/${slug}.mp3`);
}

export function speakLetter(letter) {
  const char = String(letter || "").trim().toLowerCase();
  if (!/^[a-z]$/.test(char)) return;
  playVoiceFile(`${VOICE_BASE}/letters/${char}.mp3`);
}

export function speakExample(letter, illustrationKey) {
  const char = String(letter || "").trim().toLowerCase();
  const key = String(illustrationKey || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (!/^[a-z]$/.test(char) || !key) return;
  playVoiceFile(`${VOICE_BASE}/examples/${char}-${key}.mp3`);
}

export function speakWord(letter, illustrationKey) {
  speakExample(letter, illustrationKey);
}

export function speakFindLetter(letter) {
  const char = String(letter || "").trim().toLowerCase();
  if (!/^[a-z]$/.test(char)) return;
  playVoiceFile(`${VOICE_BASE}/find/${char}.mp3`);
}

export function speakCorrect() {
  lastCorrectIdx = pickRandomIndex(CORRECT_CLIPS.length, lastCorrectIdx);
  playVoiceFile(CORRECT_CLIPS[lastCorrectIdx]);
}

export function speakRetry() {
  lastRetryIdx = pickRandomIndex(RETRY_CLIPS.length, lastRetryIdx);
  playVoiceFile(RETRY_CLIPS[lastRetryIdx]);
}

export function speakInstruction() {}
