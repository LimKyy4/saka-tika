// src/context/AudioContext.jsx
// Studio Audio Engine for SAKA TIKA: Mengenal Huruf
// Features studio BGM rotation using Howler, automated synth fallback, and voice guidance.
// STRICT ZERO EMOJIS POLICY: Only lucide-react icons or custom vector graphics.

import { createContext, useState, useEffect, useCallback, useMemo, useRef, useContext } from "react";
import { Howl, Howler } from "howler";
import * as synth from "../utils/soundSynthesizer.js";
import { configureVoice, stopVoice } from "../utils/speechEngine.js";

const AudioContext = createContext(null);

const BGM_NORMAL_VOLUME = 0.28;
const BGM_VOICE_DUCK_VOLUME = 0.06;

// Playlist of normalized studio BGM tracks
const BGM_PLAYLIST = [
  "/audio/bgm/ukulele.mp3",
  "/audio/bgm/littleidea.mp3",
  "/audio/bgm/smile.mp3",
  "/audio/bgm/happiness-129206.mp3",
  "/audio/bgm/folk-uplifting.mp3",
  "/audio/bgm/upbeat-happy.mp3",
  "/audio/bgm/happy-music-112291.mp3",
  "/audio/bgm/light-step-8021.mp3",
];

export function AudioProvider({ children, isIntroActive = false }) {
  // Always initialize audio ON at cold launch so BGM and SFX start active
  const [isBgmEnabled, setIsBgmEnabled] = useState(true);
  const [isSfxEnabled, setIsSfxEnabled] = useState(true);
  const [isBgmDucked, setIsBgmDucked] = useState(false);

  // Track user gesture to prevent browser autoplay policy warnings
  const [hasInteracted, setHasInteracted] = useState(false);

  const currentTrackIdxRef = useRef(0);
  const bgmHowlRef = useRef(null);
  const synthControllerRef = useRef(null);
  const isUsingSynthFallbackRef = useRef(false);
  const isBgmEnabledRef = useRef(isBgmEnabled);
  const isVoiceSpeakingRef = useRef(false);

  useEffect(() => {
    isBgmEnabledRef.current = isBgmEnabled;
  }, [isBgmEnabled]);

  useEffect(() => {
    configureVoice({
      isEnabled: () => isBgmEnabledRef.current,
      onSpeaking: (speaking) => {
        isVoiceSpeakingRef.current = speaking;
        const howl = bgmHowlRef.current;
        if (!howl) return;
        const targetVol = speaking ? BGM_VOICE_DUCK_VOLUME : BGM_NORMAL_VOLUME;
        try {
          howl.fade(howl.volume(), targetVol, speaking ? 120 : 280);
        } catch {
          howl.volume(targetVol);
        }
      },
    });
    return () => stopVoice();
  }, []);

  // Stop active BGM (Howl or synth)
  const stopBgmInternal = useCallback(() => {
    if (bgmHowlRef.current) {
      try {
        bgmHowlRef.current.stop();
        bgmHowlRef.current.unload();
      } catch {
        // Ignore teardown errors on partially initialized Howl instances
      }
      bgmHowlRef.current = null;
    }
    if (synthControllerRef.current) {
      try {
        synthControllerRef.current.stop();
      } catch {
        // Ignore Web Audio teardown errors
      }
      synthControllerRef.current = null;
    }
  }, []);

  // Play next or indexed BGM track with fallback
  const playTrackInternal = useCallback((trackIndex) => {
    stopBgmInternal();

    const trackPath = BGM_PLAYLIST[trackIndex % BGM_PLAYLIST.length];

    try {
      const howl = new Howl({
        src: [trackPath],
        html5: false,
        preload: true,
        volume: isVoiceSpeakingRef.current ? BGM_VOICE_DUCK_VOLUME : BGM_NORMAL_VOLUME,
        autoplay: true,
        onend: () => {
          // Auto rotate to next track in playlist
          currentTrackIdxRef.current = (currentTrackIdxRef.current + 1) % BGM_PLAYLIST.length;
          playTrackInternal(currentTrackIdxRef.current);
        },
        onloaderror: () => {
          // Fall back gracefully to soundSynthesizer
          isUsingSynthFallbackRef.current = true;
          if (!synthControllerRef.current) {
            synthControllerRef.current = new synth.BgmSynthesizerController();
            synthControllerRef.current.start();
          }
        },
        onplayerror: () => {
          howl.once("unlock", () => {
            howl.play();
          });
        },
      });

      bgmHowlRef.current = howl;
      isUsingSynthFallbackRef.current = false;
    } catch {
      // Fallback to synth controller
      isUsingSynthFallbackRef.current = true;
      if (!synthControllerRef.current) {
        synthControllerRef.current = new synth.BgmSynthesizerController();
        synthControllerRef.current.start();
      }
    }
  }, [stopBgmInternal]);

  // Browser Autoplay interaction listener to unlock audio strictly after user gesture
  useEffect(() => {
    const handleFirstUserInteraction = () => {
      setHasInteracted(true);

      // Safely resume Howler Web Audio context if available
      try {
        if (typeof Howler !== "undefined" && Howler.ctx && Howler.ctx.state === "suspended") {
          Howler.ctx.resume().catch(() => {});
        }
      } catch {
        // ignore
      }

      // Safely unlock synth context
      synth.unlockAudio();

      window.removeEventListener("pointerdown", handleFirstUserInteraction);
      window.removeEventListener("keydown", handleFirstUserInteraction);
      window.removeEventListener("touchstart", handleFirstUserInteraction);
    };

    window.addEventListener("pointerdown", handleFirstUserInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstUserInteraction, { passive: true });
    window.addEventListener("touchstart", handleFirstUserInteraction, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstUserInteraction);
      window.removeEventListener("keydown", handleFirstUserInteraction);
      window.removeEventListener("touchstart", handleFirstUserInteraction);
    };
  }, []);

  // Manage BGM play/pause based on toggle state, intro state, song ducking, and browser audio permission
  useEffect(() => {
    if (isIntroActive || isBgmDucked || !hasInteracted) {
      if (isBgmDucked) stopVoice();
      stopBgmInternal();
      return;
    }

    if (isBgmEnabled) {
      playTrackInternal(currentTrackIdxRef.current);
    } else {
      stopVoice();
      stopBgmInternal();
    }

    return () => {
      stopBgmInternal();
    };
  }, [isIntroActive, isBgmDucked, hasInteracted, isBgmEnabled, playTrackInternal, stopBgmInternal]);

  // Persist settings within active session only (resets on close)
  useEffect(() => {
    try {
      sessionStorage.setItem("saka_tika_bgm", JSON.stringify(isBgmEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [isBgmEnabled]);

  useEffect(() => {
    try {
      sessionStorage.setItem("saka_tika_sfx", JSON.stringify(isSfxEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [isSfxEnabled]);

  // Play SFX with immediate synthesizer responsiveness and fallback
  const playSfx = useCallback(
    (type) => {
      if (!isSfxEnabled) return;

      // Unlock on explicit sound invocation
      synth.unlockAudio();

      switch (type) {
        case "click":
          synth.playClickSound();
          break;
        case "hover":
          synth.playHoverSound();
          break;
        case "success":
          synth.playSuccessSound();
          break;
        case "error":
          synth.playErrorSound();
          break;
        case "fanfare":
          synth.playFanfareSound();
          break;
        case "note-do":
          synth.playXylophoneNote(0);
          break;
        case "note-re":
          synth.playXylophoneNote(1);
          break;
        case "note-mi":
          synth.playXylophoneNote(2);
          break;
        case "chirp":
          synth.playBirdChirp();
          break;
        case "sun-chime":
          synth.playSunChime();
          break;
        default:
          synth.playClickSound();
      }
    },
    [isSfxEnabled]
  );

  const toggleBgm = useCallback(() => {
    synth.unlockAudio();
    setHasInteracted(true);
    setIsBgmEnabled((prev) => {
      const next = !prev;
      isBgmEnabledRef.current = next;
      if (!next) stopVoice();
      return next;
    });
  }, []);

  const toggleSfx = useCallback(() => {
    synth.unlockAudio();
    setHasInteracted(true);
    setIsSfxEnabled((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      isBgmEnabled,
      isSfxEnabled,
      isBgmDucked,
      setIsBgmDucked,
      toggleBgm,
      toggleSfx,
      playSfx,
    }),
    [isBgmEnabled, isSfxEnabled, isBgmDucked, toggleBgm, toggleSfx, playSfx]
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
}
