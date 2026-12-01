// src/views/modules/MengenalHurufView.jsx
// SAKA TIKA: "Mengenal Huruf A-Z" - Tactile 3D Toy Keycap Board (7+7+6+6 Grid),
// Zero-Latency WebAudio Beat-Synced "Play Lagu" Choreography, & Single-Focus Detail Modal.
// STRICT ZERO SCROLLBAR APP LOCK: h-screen w-screen overflow-hidden select-none.
// STRICT ZERO EMOJIS & ZERO STAR ICONS POLICY: Only lucide-react icons (no Star) and custom vectors.

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Volume2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Music,
  Music2,
  Square,
  RotateCcw,
  Repeat,
  Sparkles,
} from "lucide-react";

import { useGame } from "../../context/GameContext.jsx";
import { useAudio } from "../../context/AudioContext.jsx";
import { ALPHABET_DATA } from "../../data/masterDataset.js";
import {
  CALIBRATED_ABC_SONG_DURATION,
  ABC_SONG_BEAT_SEC,
  resolveSongLetterIndex,
} from "../../data/abcSongTimeline.js";
import { speakLetter, speakWord, speakInstruction } from "../../utils/speechEngine.js";
import BlueStorybookBackground from "../../components/background/BlueStorybookBackground.jsx";
import WordIllustration from "../../components/illustrations/WordIllustration.jsx";

// Balanced 4-row arrangement: 7 + 7 + 6 + 6
const ALPHABET_ROWS = [
  { rowIdx: 0, offset: 0, colOffset: 0, items: ALPHABET_DATA.slice(0, 7) },
  { rowIdx: 1, offset: 7, colOffset: 0, items: ALPHABET_DATA.slice(7, 14) },
  { rowIdx: 2, offset: 14, colOffset: 0.5, items: ALPHABET_DATA.slice(14, 20) },
  { rowIdx: 3, offset: 20, colOffset: 0.5, items: ALPHABET_DATA.slice(20, 26) },
];

// Pastel musical notes floating softly around the board edges during "Play Lagu"
const FLOATING_BOARD_NOTES = [
  { id: "n1", pos: "top-3 left-4", bg: "bg-rose-100 border-rose-300 text-rose-500", icon: 1, delay: 0 },
  { id: "n2", pos: "top-14 left-2", bg: "bg-amber-100 border-amber-300 text-amber-600", icon: 2, delay: 0.35 },
  { id: "n3", pos: "bottom-20 left-3", bg: "bg-emerald-100 border-emerald-300 text-emerald-600", icon: 1, delay: 0.7 },
  { id: "n4", pos: "bottom-4 left-6", bg: "bg-sky-100 border-sky-300 text-sky-600", icon: 2, delay: 1.05 },
  { id: "n5", pos: "top-14 right-2", bg: "bg-violet-100 border-violet-300 text-violet-600", icon: 2, delay: 0.25 },
  { id: "n6", pos: "bottom-24 right-3", bg: "bg-pink-100 border-pink-300 text-pink-500", icon: 1, delay: 0.6 },
  { id: "n7", pos: "bottom-4 right-6", bg: "bg-teal-100 border-teal-300 text-teal-600", icon: 2, delay: 0.95 },
];

// High-contrast letter ink colors on light pastel toy keycap surfaces (>= 4.5:1)
const CRISP_LETTER_COLORS = {
  "#EF4444": "#DC2626",
  "#3B82F6": "#2563EB",
  "#10B981": "#047857",
  "#F59E0B": "#B45309",
  "#8B5CF6": "#6D28D9",
  "#EC4899": "#BE185D",
  "#14B8A6": "#0F766E",
  "#F97316": "#C2410C",
  "#06B6D4": "#0369A1",
  "#22C55E": "#15803D",
  "#6366F1": "#4338CA",
  "#0284C7": "#0369A1",
  "#059669": "#047857",
  "#7C3AED": "#6D28D9",
};

// Tactile 3D pastel keycap themes mapped by raw color so cards pop off the board
const KEYCAP_THEME_BY_COLOR = {
  "#EF4444": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#FFF5F5] to-[#FFE4E6]",
    border: "border-rose-300 border-b-rose-400 hover:border-rose-400",
    dot: "bg-rose-300",
  },
  "#3B82F6": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F0F7FF] to-[#DBEAFE]",
    border: "border-blue-300 border-b-blue-400 hover:border-blue-400",
    dot: "bg-blue-300",
  },
  "#10B981": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F0FDF7] to-[#D1FAE5]",
    border: "border-emerald-300 border-b-emerald-400 hover:border-emerald-400",
    dot: "bg-emerald-300",
  },
  "#F59E0B": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#FFFBEB] to-[#FEF3C7]",
    border: "border-amber-300 border-b-amber-400 hover:border-amber-400",
    dot: "bg-amber-300",
  },
  "#8B5CF6": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F7F5FF] to-[#EDE9FE]",
    border: "border-violet-300 border-b-violet-400 hover:border-violet-400",
    dot: "bg-violet-300",
  },
  "#EC4899": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#FFF5FA] to-[#FCE7F3]",
    border: "border-pink-300 border-b-pink-400 hover:border-pink-400",
    dot: "bg-pink-300",
  },
  "#14B8A6": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F0FDFA] to-[#CCFBF1]",
    border: "border-teal-300 border-b-teal-400 hover:border-teal-400",
    dot: "bg-teal-300",
  },
  "#F97316": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#FFF7ED] to-[#FFEDD5]",
    border: "border-orange-300 border-b-orange-400 hover:border-orange-400",
    dot: "bg-orange-300",
  },
  "#06B6D4": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F0FAFF] to-[#E0F2FE]",
    border: "border-sky-300 border-b-sky-400 hover:border-sky-400",
    dot: "bg-sky-300",
  },
  "#22C55E": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F0FDF4] to-[#DCFCE7]",
    border: "border-green-300 border-b-green-400 hover:border-green-400",
    dot: "bg-green-300",
  },
  "#6366F1": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F5F7FF] to-[#E0E7FF]",
    border: "border-indigo-300 border-b-indigo-400 hover:border-indigo-400",
    dot: "bg-indigo-300",
  },
  "#0284C7": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F0F9FF] to-[#E0F2FE]",
    border: "border-sky-300 border-b-sky-400 hover:border-sky-400",
    dot: "bg-sky-300",
  },
  "#059669": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#ECFDF5] to-[#D1FAE5]",
    border: "border-emerald-300 border-b-emerald-400 hover:border-emerald-400",
    dot: "bg-emerald-300",
  },
  "#7C3AED": {
    surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F5F3FF] to-[#EDE9FE]",
    border: "border-purple-300 border-b-purple-400 hover:border-purple-400",
    dot: "bg-purple-300",
  },
};

function getCrispLetterColor(rawColor) {
  return CRISP_LETTER_COLORS[rawColor] || rawColor || "#1B4965";
}

function getKeycapTheme(rawColor) {
  return (
    KEYCAP_THEME_BY_COLOR[rawColor] || {
      surface: "bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#E2E8F0]",
      border: "border-slate-300 border-b-slate-400 hover:border-sky-400",
      dot: "bg-sky-300",
    }
  );
}

export default function MengenalHurufView() {
  const { addStars, discoverLetter, isLetterDiscovered } = useGame();
  const { playSfx, isBgmEnabled, setIsBgmDucked } = useAudio();

  const [selectedLetter, setSelectedLetter] = useState(null);
  const [visitedLetters, setVisitedLetters] = useState(() => new Set());

  // "Play Lagu" full-board state (Loop defaults ON)
  const [isSongMode, setIsSongMode] = useState(false);
  const [activeSongLetterIndex, setActiveSongLetterIndex] = useState(-1);
  const [isLoopEnabled, setIsLoopEnabled] = useState(true);
  const [outroDanceIndices, setOutroDanceIndices] = useState([]);

  const isLoopEnabledRef = useRef(isLoopEnabled);
  const isBgmEnabledRef = useRef(isBgmEnabled);
  const rafRef = useRef(null);
  const pendingAlphabetCelebrationRef = useRef(false);
  const hasCelebratedAlphabetRef = useRef(false);

  // Zero-latency WebAudio preloaded song buffer + HTMLAudio fallback
  const songCtxRef = useRef(null);
  const songBufferRef = useRef(null);
  const songSourceRef = useRef(null);
  const songGainRef = useRef(null);
  const songStartCtxTimeRef = useRef(0);
  const fallbackAudioRef = useRef(null);

  const [celebrationState, setCelebrationState] = useState(null);

  useEffect(() => {
    isLoopEnabledRef.current = isLoopEnabled;
    if (songSourceRef.current) {
      songSourceRef.current.loop = isLoopEnabled;
    }
  }, [isLoopEnabled]);

  useEffect(() => {
    isBgmEnabledRef.current = isBgmEnabled;
    if (songGainRef.current && songCtxRef.current) {
      songGainRef.current.gain.setValueAtTime(
        isBgmEnabled ? 0.94 : 0,
        songCtxRef.current.currentTime
      );
    }
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.muted = !isBgmEnabled;
    }
  }, [isBgmEnabled]);

  // Preload & decode /audio/lagu-abc.mp3 on mount so "Play Lagu" starts with zero delay
  useEffect(() => {
    let cancelled = false;

    const preloadAudioEl = new Audio("/audio/lagu-abc.mp3");
    preloadAudioEl.preload = "auto";
    preloadAudioEl.load();
    fallbackAudioRef.current = preloadAudioEl;

    const preloadWebAudio = async () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        songCtxRef.current = ctx;
        const res = await fetch("/audio/lagu-abc.mp3");
        if (!res.ok || cancelled) return;
        const arrBuf = await res.arrayBuffer();
        if (cancelled) return;
        const decoded = await ctx.decodeAudioData(arrBuf);
        if (!cancelled) {
          songBufferRef.current = decoded;
        }
      } catch {
        // Fallback HTMLAudioElement handles playback cleanly
      }
    };

    preloadWebAudio();

    return () => {
      cancelled = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (songSourceRef.current) {
        try {
          songSourceRef.current.onended = null;
          songSourceRef.current.stop();
          songSourceRef.current.disconnect();
        } catch {
          // Ignore teardown errors
        }
        songSourceRef.current = null;
      }
      if (songCtxRef.current) {
        try {
          songCtxRef.current.close();
        } catch {
          // Ignore close errors
        }
        songCtxRef.current = null;
      }
      if (fallbackAudioRef.current) {
        try {
          fallbackAudioRef.current.pause();
          fallbackAudioRef.current.onended = null;
          fallbackAudioRef.current.onerror = null;
        } catch {
          // Ignore pause errors
        }
        fallbackAudioRef.current = null;
      }
      setIsBgmDucked(false);
    };
  }, [setIsBgmDucked]);

  const songPhase =
    activeSongLetterIndex < 0
      ? "intro"
      : activeSongLetterIndex >= 26
      ? "outro"
      : "singing";

  // During Outro phase after Z, pick 6-8 random distinct cards every ~320ms for spotlight dance
  useEffect(() => {
    if (!isSongMode || songPhase !== "outro") {
      setOutroDanceIndices([]);
      return;
    }

    const pickRandomDancers = () => {
      const danceCount = 6 + Math.floor(Math.random() * 3);
      const picked = new Set();
      while (picked.size < danceCount) {
        picked.add(Math.floor(Math.random() * 26));
      }
      setOutroDanceIndices(Array.from(picked));
    };

    pickRandomDancers();
    const intervalId = setInterval(pickRandomDancers, 320);
    return () => clearInterval(intervalId);
  }, [isSongMode, songPhase]);

  const launchGrandCelebration = useCallback(
    (type) => {
      playSfx("fanfare");
      playSfx("success");

      confetti({
        particleCount: 85,
        angle: 60,
        spread: 70,
        origin: { x: 0.15, y: 0.6 },
        colors: ["#F59E0B", "#EF4444", "#10B981", "#38BDF8", "#EC4899"],
      });
      confetti({
        particleCount: 85,
        angle: 120,
        spread: 70,
        origin: { x: 0.85, y: 0.6 },
        colors: ["#F59E0B", "#EF4444", "#10B981", "#38BDF8", "#EC4899"],
      });

      setCelebrationState({ type });
    },
    [playSfx]
  );

  // Stop & reset /audio/lagu-abc.mp3 and restore BGM cleanly
  const stopAbcSong = useCallback(
    (exitSongMode = true) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (songSourceRef.current) {
        try {
          songSourceRef.current.onended = null;
          songSourceRef.current.stop();
          songSourceRef.current.disconnect();
        } catch {
          // Ignore teardown errors
        }
        songSourceRef.current = null;
      }
      if (fallbackAudioRef.current) {
        try {
          fallbackAudioRef.current.pause();
          fallbackAudioRef.current.currentTime = 0;
        } catch {
          // Ignore media teardown errors
        }
        fallbackAudioRef.current.onended = null;
        fallbackAudioRef.current.onerror = null;
      }
      setIsBgmDucked(false);
      setActiveSongLetterIndex(-1);
      setOutroDanceIndices([]);
      if (exitSongMode) {
        setIsSongMode(false);
      }
    },
    [setIsBgmDucked]
  );

  // Start /audio/lagu-abc.mp3 immediately with zero-latency Web Audio buffer (or preloaded HTMLAudio fallback)
  const startAbcSong = useCallback(() => {
    stopAbcSong(false);
    setSelectedLetter(null);
    setCelebrationState(null);
    setIsSongMode(true);
    setActiveSongLetterIndex(-1);
    setIsBgmDucked(true);

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    const ctx = songCtxRef.current;
    const buffer = songBufferRef.current;

    if (ctx && buffer) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = isLoopEnabledRef.current;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(isBgmEnabledRef.current ? 0.94 : 0, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);

      songSourceRef.current = source;
      songGainRef.current = gain;
      songStartCtxTimeRef.current = ctx.currentTime;

      const dur = buffer.duration || CALIBRATED_ABC_SONG_DURATION;

      source.onended = () => {
        if (songSourceRef.current !== source) return;
        if (!isLoopEnabledRef.current) {
          stopAbcSong(true);
          launchGrandCelebration("song");
        }
      };

      const tickWebAudio = () => {
        if (songSourceRef.current !== source) return;
        const elapsed = Math.max(0, ctx.currentTime - songStartCtxTimeRef.current);
        const currentPos = isLoopEnabledRef.current ? elapsed % dur : elapsed;
        const nextIdx = resolveSongLetterIndex(currentPos, dur);
        setActiveSongLetterIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        rafRef.current = requestAnimationFrame(tickWebAudio);
      };

      source.start(0);
      rafRef.current = requestAnimationFrame(tickWebAudio);
      return;
    }

    // Fallback using already-preloaded HTMLAudioElement
    const audio = fallbackAudioRef.current || new Audio("/audio/lagu-abc.mp3");
    fallbackAudioRef.current = audio;
    audio.currentTime = 0;
    audio.volume = 0.94;
    audio.muted = !isBgmEnabledRef.current;

    const tickAudioEl = () => {
      const el = fallbackAudioRef.current;
      if (!el || el.paused || el.ended) return;

      const dur =
        Number.isFinite(el.duration) && el.duration > 0
          ? el.duration
          : CALIBRATED_ABC_SONG_DURATION;

      const nextIdx = resolveSongLetterIndex(el.currentTime, dur);
      setActiveSongLetterIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      rafRef.current = requestAnimationFrame(tickAudioEl);
    };

    audio.onended = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      if (isLoopEnabledRef.current) {
        audio.currentTime = 0;
        setActiveSongLetterIndex(-1);
        setOutroDanceIndices([]);
        audio
          .play()
          .then(() => {
            rafRef.current = requestAnimationFrame(tickAudioEl);
          })
          .catch(() => stopAbcSong(true));
        return;
      }

      stopAbcSong(true);
      launchGrandCelebration("song");
    };

    audio.onerror = () => {
      stopAbcSong(true);
    };

    audio
      .play()
      .then(() => {
        rafRef.current = requestAnimationFrame(tickAudioEl);
      })
      .catch(() => {
        audio.muted = true;
        audio
          .play()
          .then(() => {
            rafRef.current = requestAnimationFrame(tickAudioEl);
          })
          .catch(() => stopAbcSong(true));
      });
  }, [stopAbcSong, setIsBgmDucked, launchGrandCelebration]);

  const handleToggleSongMode = useCallback(() => {
    playSfx("click");
    if (isSongMode) {
      stopAbcSong(true);
    } else {
      startAbcSong();
    }
  }, [isSongMode, playSfx, stopAbcSong, startAbcSong]);

  const markLetterVisited = useCallback(
    (letterObj) => {
      setVisitedLetters((prev) => {
        if (prev.has(letterObj.letter)) return prev;
        const next = new Set(prev);
        next.add(letterObj.letter);
        if (next.size === ALPHABET_DATA.length && !hasCelebratedAlphabetRef.current) {
          pendingAlphabetCelebrationRef.current = true;
          hasCelebratedAlphabetRef.current = true;
        }
        return next;
      });

      if (!isLetterDiscovered(letterObj.letter)) {
        discoverLetter(letterObj.letter);
        addStars(1);
      }
    },
    [isLetterDiscovered, discoverLetter, addStars]
  );

  const handleCardClick = useCallback(
    (letterObj) => {
      if (isSongMode) {
        stopAbcSong(true);
      }

      playSfx("click");
      setSelectedLetter(letterObj);
      speakLetter(letterObj);
      markLetterVisited(letterObj);
    },
    [isSongMode, stopAbcSong, playSfx, markLetterVisited]
  );

  // Interactive A-Z Keyboard Shortcuts directly on the board
  useEffect(() => {
    const handleBoardKeyDown = (e) => {
      if (selectedLetter || celebrationState) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = String(e.key || "").toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        const match = ALPHABET_DATA.find((item) => item.letter === key);
        if (match) {
          e.preventDefault();
          handleCardClick(match);
        }
      }
    };
    window.addEventListener("keydown", handleBoardKeyDown);
    return () => window.removeEventListener("keydown", handleBoardKeyDown);
  }, [selectedLetter, celebrationState, handleCardClick]);

  // Free previous/next navigation inside LetterDetailModal
  const handleNavigateModalLetter = useCallback(
    (direction) => {
      if (!selectedLetter) return;
      const currentIndex = ALPHABET_DATA.findIndex(
        (item) => item.letter === selectedLetter.letter
      );
      const newIndex = currentIndex + direction;
      if (newIndex < 0 || newIndex >= ALPHABET_DATA.length) return;

      playSfx("click");
      const nextLetterObj = ALPHABET_DATA[newIndex];
      setSelectedLetter(nextLetterObj);
      speakLetter(nextLetterObj);
      markLetterVisited(nextLetterObj);
    },
    [selectedLetter, playSfx, markLetterVisited]
  );

  const handleCloseDetailModal = useCallback(() => {
    playSfx("click");
    setSelectedLetter(null);
    if (pendingAlphabetCelebrationRef.current) {
      pendingAlphabetCelebrationRef.current = false;
      launchGrandCelebration("alphabet");
      speakInstruction("Hore! Semua 26 huruf A sampai Z berhasil kamu pelajari!");
    }
  }, [playSfx, launchGrandCelebration]);

  return (
    <main className="relative z-10 flex flex-col h-full w-full max-h-screen overflow-hidden justify-between select-none p-2 sm:p-3">
      {/* Base Layer: Lightweight Sky & Royal Blue Storybook Background */}
      <BlueStorybookBackground />

      {/* Crisp Tactile 3D Ivory Game Board (Full 26-Letter Balanced 7+7+6+6 Stage) */}
      <section className="relative z-10 max-w-6xl w-full flex-1 min-h-0 mx-auto my-auto bg-gradient-to-b from-[#FFFDF9] to-[#F3F9FF] border-4 border-sky-200 border-b-[10px] border-b-sky-400/80 shadow-[0_18px_36px_rgba(12,52,115,0.28)] rounded-[2.25rem] px-4 py-3 md:px-7 md:py-4 flex flex-col justify-between overflow-hidden">
        {/* Lightweight GPU-composited Transform Keyframes for Lively Song Choreography */}
        <style>{`
          @keyframes abcSwayMarch {
            0% { transform: translate3d(-12px, 0, 0) rotate(-4deg) scale(1); }
            25% { transform: translate3d(0, -6px, 0) rotate(0deg) scale(1.03); }
            50% { transform: translate3d(12px, 0, 0) rotate(4deg) scale(1); }
            75% { transform: translate3d(0, -6px, 0) rotate(0deg) scale(1.03); }
            100% { transform: translate3d(-12px, 0, 0) rotate(-4deg) scale(1); }
          }
          @keyframes abcActivePop {
            0% { transform: translate3d(0, -2px, 0) scale(1.06) rotate(-5deg); }
            35% { transform: translate3d(0, -13px, 0) scale(1.19) rotate(5deg); }
            70% { transform: translate3d(0, -9px, 0) scale(1.14) rotate(-3deg); }
            100% { transform: translate3d(0, -10px, 0) scale(1.15) rotate(0deg); }
          }
          @keyframes abcSungGroove {
            0%, 100% { transform: translate3d(-4px, 0, 0) rotate(-1.5deg); }
            50% { transform: translate3d(4px, -4px, 0) rotate(1.5deg) scale(1.02); }
          }
          .abc-anim-intro {
            animation: abcSwayMarch ${ABC_SONG_BEAT_SEC * 4}s ease-in-out infinite;
          }
          .abc-anim-active {
            animation: abcActivePop 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .abc-anim-sung {
            animation: abcSungGroove ${ABC_SONG_BEAT_SEC * 2}s ease-in-out infinite;
          }
          .abc-anim-outro-dance {
            animation: abcSwayMarch ${ABC_SONG_BEAT_SEC * 3}s ease-in-out infinite;
          }
          .abc-anim-outro-wave {
            animation: abcSwayMarch ${ABC_SONG_BEAT_SEC * 4}s ease-in-out infinite;
          }
        `}</style>

        {/* Floating Pastel Musical Notes Around Board Edges During Song Playback */}
        <AnimatePresence>
          {isSongMode && (
            <motion.div
              key="floating-board-notes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-30 overflow-hidden"
            >
              {FLOATING_BOARD_NOTES.map((note) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, scale: 0.6, y: 12 }}
                  animate={{
                    opacity: [0.75, 1, 0.75],
                    y: [8, -16, 8],
                    rotate: [-10, 10, -10],
                    scale: [0.95, 1.1, 0.95],
                  }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{
                    duration: ABC_SONG_BEAT_SEC * 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: note.delay,
                  }}
                  className={`absolute ${note.pos} w-7 h-7 rounded-full border-2 shadow-sm flex items-center justify-center ${note.bg}`}
                >
                  {note.icon === 1 ? (
                    <Music size={13} className="stroke-[2.5]" />
                  ) : (
                    <Music2 size={13} className="stroke-[2.5]" />
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Board Header: Play Lagu & Loop: ON aligned Top-Right (clear of floating Sound button) */}
        <header className="relative z-20 shrink-0 flex items-center justify-end gap-2 sm:gap-2.5 mb-2 w-full pr-12 sm:pr-14">
          <button
            type="button"
            onClick={handleToggleSongMode}
            aria-label={isSongMode ? "Hentikan Lagu ABC" : "Putar Lagu ABC"}
            className={`px-4 py-1.5 sm:py-2 rounded-full border-2 border-white border-b-4 font-display font-extrabold text-xs md:text-sm text-white shadow-md flex items-center gap-1.5 cursor-pointer select-none transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
              isSongMode
                ? "bg-gradient-to-b from-rose-500 to-red-600 border-b-red-800 scale-105"
                : "bg-gradient-to-b from-amber-500 to-orange-600 border-b-orange-800"
            }`}
          >
            {isSongMode ? (
              <>
                <Square size={13} aria-hidden="true" className="fill-current" />
                <span>Stop Lagu</span>
              </>
            ) : (
              <>
                <Music size={15} aria-hidden="true" className="stroke-[2.5]" />
                <span>Play Lagu</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playSfx("click");
              setIsLoopEnabled((prev) => !prev);
            }}
            aria-pressed={isLoopEnabled}
            aria-label={
              isLoopEnabled
                ? "Matikan ulang otomatis Lagu ABC"
                : "Nyalakan ulang otomatis Lagu ABC"
            }
            className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border-2 border-b-4 font-display text-xs md:text-sm shadow-md flex items-center gap-1.5 cursor-pointer select-none transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
              isLoopEnabled
                ? "bg-gradient-to-b from-sky-500 to-blue-600 border-white border-b-blue-800 text-white font-extrabold"
                : "bg-slate-100 border-slate-200 border-b-slate-300 text-slate-700 font-bold"
            }`}
          >
            <Repeat size={13} aria-hidden="true" className="stroke-[2.6]" />
            <span>{isLoopEnabled ? "Loop: ON" : "Loop: OFF"}</span>
          </button>
        </header>

        {/* Balanced 4-Row x 26-Card Tactile Toy Keycap Grid (7 + 7 + 6 + 6) */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-between gap-2.5 md:gap-3 overflow-visible py-1">
          {ALPHABET_ROWS.map((row) => (
            <div
              key={row.rowIdx}
              className="flex items-center justify-center gap-2.5 md:gap-3.5 flex-1 min-h-0"
            >
              {row.items.map((letterObj, slotIdx) => {
                const globalIndex = row.offset + slotIdx;
                const visualCol = row.colOffset + slotIdx;
                const isSongNeighbor =
                  isSongMode &&
                  songPhase === "singing" &&
                  ((slotIdx > 0 && globalIndex - 1 === activeSongLetterIndex) ||
                    (slotIdx < row.items.length - 1 &&
                      globalIndex + 1 === activeSongLetterIndex));

                return (
                  <ToyLetterCard
                    key={letterObj.letter}
                    item={letterObj}
                    globalIndex={globalIndex}
                    visualCol={visualCol}
                    isVisited={!isSongMode && visitedLetters.has(letterObj.letter)}
                    isSongMode={isSongMode}
                    songPhase={songPhase}
                    activeSongLetterIndex={activeSongLetterIndex}
                    isSongNeighbor={isSongNeighbor}
                    isOutroDance={
                      isSongMode &&
                      songPhase === "outro" &&
                      outroDanceIndices.includes(globalIndex)
                    }
                    onClick={() => handleCardClick(letterObj)}
                    onHover={() => playSfx("hover")}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Floating Letter Detail Card Modal (Single Large Image + Name) */}
      <AnimatePresence>
        {selectedLetter && (
          <LetterDetailModal
            letterObj={selectedLetter}
            onClose={handleCloseDetailModal}
            onNavigate={handleNavigateModalLetter}
            playSfx={playSfx}
          />
        )}
      </AnimatePresence>

      {/* Grand Celebration Finale Modal */}
      <AnimatePresence>
        {celebrationState && (
          <GrandCelebrationModal
            type={celebrationState.type}
            onReplaySong={() => {
              playSfx("click");
              startAbcSong();
            }}
            onContinue={() => {
              playSfx("click");
              setCelebrationState(null);
              if (isSongMode) {
                stopAbcSong(true);
              }
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

// Tactile 3D Toy Keycap Letter Card (Letters Only, GPU-only Song Choreography)
function ToyLetterCard({
  item,
  globalIndex,
  visualCol,
  isVisited,
  isSongMode,
  songPhase,
  activeSongLetterIndex,
  isSongNeighbor,
  isOutroDance,
  onClick,
  onHover,
}) {
  const isSongIntro = isSongMode && songPhase === "intro";
  const isSongOutro = isSongMode && songPhase === "outro";
  const isSongActive =
    isSongMode && songPhase === "singing" && globalIndex === activeSongLetterIndex;
  const isSongSung =
    isSongMode && songPhase === "singing" && globalIndex < activeSongLetterIndex;

  const crispColor = getCrispLetterColor(item.color);
  const theme = getKeycapTheme(item.color);

  let animClass = "";
  let animDelay = undefined;

  if (isSongIntro) {
    animClass = "abc-anim-intro";
    animDelay = `${(visualCol * 0.035).toFixed(2)}s`;
  } else if (isSongActive) {
    animClass = "abc-anim-active";
  } else if (isSongSung) {
    animClass = "abc-anim-sung";
    animDelay = `${((globalIndex % 4) * 0.08).toFixed(2)}s`;
  } else if (isSongOutro) {
    animClass = isOutroDance ? "abc-anim-outro-dance" : "abc-anim-outro-wave";
    animDelay = `${(visualCol * 0.035).toFixed(2)}s`;
  }

  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onClick={onClick}
      aria-label={`Huruf ${item.letter} untuk ${item.word}`}
      style={animDelay ? { animationDelay: animDelay } : undefined}
      className={`relative group w-[12.8%] max-w-[144px] shrink-0 h-full rounded-2xl px-2 py-1.5 md:px-2.5 md:py-2 flex flex-col items-center justify-center cursor-pointer select-none transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${animClass} ${
        isSongActive
          ? "border-[3px] border-amber-400 border-b-[8px] border-b-amber-500 ring-4 ring-yellow-300 bg-gradient-to-b from-amber-50 via-yellow-100 to-amber-200 shadow-xl z-20"
          : isSongNeighbor
          ? "border-2 border-amber-300 border-b-[7px] border-b-amber-400 bg-gradient-to-b from-white via-amber-50 to-amber-100 -translate-y-1 scale-105 shadow-md z-10"
          : isSongOutro && isOutroDance
          ? "border-[3px] border-sky-400 border-b-[8px] border-b-sky-500 ring-4 ring-cyan-200 bg-gradient-to-b from-cyan-50 via-white to-sky-100 shadow-lg z-20"
          : isSongSung
          ? "bg-gradient-to-b from-white via-sky-50 to-sky-100 border-2 border-sky-300 border-b-[7px] border-b-sky-400 shadow-sm"
          : isVisited
          ? "bg-gradient-to-b from-white via-emerald-50/70 to-emerald-100/80 border-2 border-emerald-300 border-b-[7px] border-b-emerald-400 shadow-md hover:-translate-y-1.5 hover:scale-[1.04] hover:shadow-lg active:translate-y-[3px] active:border-b-[3px]"
          : `${theme.surface} border-2 border-b-[7px] ${theme.border} shadow-[0_6px_12px_rgba(15,23,42,0.08)] hover:-translate-y-1.5 hover:scale-[1.04] hover:shadow-lg active:translate-y-[3px] active:border-b-[3px]`
      }`}
    >
      {/* Top 3D Gloss Bevel Highlight */}
      <div className="absolute top-1.5 inset-x-3 h-[2px] bg-white/95 rounded-full pointer-events-none" />

      {/* Subtle Corner Accent Dot (when not visited) */}
      {!isVisited && !isSongActive && (
        <span
          aria-hidden="true"
          className={`absolute top-2 left-2.5 w-2 h-2 rounded-full opacity-75 pointer-events-none ${theme.dot}`}
        />
      )}

      {/* Visited Checkmark Badge */}
      {isVisited && (
        <div className="absolute top-1.5 right-1.5 z-20 pointer-events-none">
          <div className="w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-xs">
            <Check size={11} aria-hidden="true" className="text-white stroke-[3]" />
          </div>
        </div>
      )}

      {/* Active Sung Letter Sparkle Badge */}
      {isSongActive && (
        <div
          aria-hidden="true"
          className="absolute -top-3.5 inset-x-0 flex items-center justify-center gap-1 pointer-events-none z-30"
        >
          <span className="w-6 h-6 rounded-full bg-amber-500 border-2 border-white text-white flex items-center justify-center shadow-md">
            <Sparkles size={12} className="stroke-[2.8]" />
          </span>
        </div>
      )}

      {/* Outro Spotlight Dancer Badge */}
      {isSongOutro && isOutroDance && (
        <div
          aria-hidden="true"
          className="absolute -top-3 inset-x-0 flex items-center justify-center pointer-events-none z-30"
        >
          <span className="w-6 h-6 rounded-full bg-sky-500 border-2 border-white text-white flex items-center justify-center shadow-md">
            <Music size={11} className="stroke-[2.6]" />
          </span>
        </div>
      )}

      {/* Bold 3D Tactile Letter Pair (Aa) */}
      <div className="flex items-baseline justify-center z-10 leading-none transition-transform duration-150 group-hover:scale-110 group-hover:-rotate-3">
        <span
          className="font-display font-black text-3xl sm:text-4xl md:text-[2.45rem] leading-none drop-shadow-[0_2px_0_rgba(255,255,255,0.95)]"
          style={{ color: crispColor }}
        >
          {item.letter}
        </span>
        <span
          className="font-display font-bold text-xl sm:text-2xl md:text-[1.65rem] opacity-90 ml-0.5 leading-none drop-shadow-[0_2px_0_rgba(255,255,255,0.95)]"
          style={{ color: crispColor }}
        >
          {item.lowercase}
        </span>
      </div>
    </button>
  );
}

// Floating Detail Card Modal (Single Big Hero Image + Name)
function LetterDetailModal({ letterObj, onClose, onNavigate, playSfx }) {
  const [activeHighlightIndex, setActiveHighlightIndex] = useState(null);
  const [isSpeakingSequence, setIsSpeakingSequence] = useState(false);
  const sequenceTimersRef = useRef([]);

  const currentIndex = useMemo(
    () => ALPHABET_DATA.findIndex((item) => item.letter === letterObj.letter),
    [letterObj.letter]
  );

  const crispColor = getCrispLetterColor(letterObj.color);

  const clearTimers = useCallback(() => {
    sequenceTimersRef.current.forEach((t) => clearTimeout(t));
    sequenceTimersRef.current = [];
    setIsSpeakingSequence(false);
    setActiveHighlightIndex(null);
  }, []);

  const primaryWord = letterObj.word || letterObj.examples?.[0]?.word || "";
  const primaryIllustrationKey =
    letterObj.illustrationKey || letterObj.examples?.[0]?.illustrationKey || "";
  const initialLetter = primaryWord.charAt(0);
  const remainingLetters = primaryWord.slice(1);
  const isHighlighted = activeHighlightIndex === 0;

  const handleWordClick = useCallback(() => {
    clearTimers();
    playSfx("click");
    setActiveHighlightIndex(0);

    speakWord({ letter: letterObj.letter, word: primaryWord });

    const timer = setTimeout(() => {
      setActiveHighlightIndex(null);
    }, 1500);
    sequenceTimersRef.current.push(timer);
  }, [letterObj.letter, primaryWord, playSfx, clearTimers]);

  const handlePlayAllSequence = useCallback(() => {
    clearTimers();
    playSfx("click");
    setIsSpeakingSequence(true);

    speakLetter(letterObj);

    const t1 = setTimeout(() => {
      setActiveHighlightIndex(0);
      speakWord({ letter: letterObj.letter, word: primaryWord });
    }, 1150);

    const t2 = setTimeout(() => {
      setActiveHighlightIndex(null);
      setIsSpeakingSequence(false);
    }, 2800);

    sequenceTimersRef.current = [t1, t2];
  }, [letterObj, primaryWord, playSfx, clearTimers]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        onNavigate(-1);
      } else if (e.key === "ArrowRight") {
        onNavigate(1);
      } else if (e.key === " ") {
        e.preventDefault();
        handleWordClick();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, onNavigate, handleWordClick]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [letterObj, clearTimers]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail huruf ${letterObj.letter}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/55 select-none"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 14 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="max-w-xl w-full max-h-[90vh] rounded-[2rem] bg-gradient-to-b from-sky-50 via-white to-amber-50/70 border-4 border-white shadow-2xl p-4 sm:p-5 flex flex-col justify-between overflow-hidden relative"
      >
        <div className="absolute top-1 inset-x-4 h-[1.5px] bg-white/80 rounded-full pointer-events-none" />

        {/* Modal Header */}
        <div
          className="flex items-center justify-between p-2.5 sm:p-3.5 rounded-2xl border-2 border-white/80 shadow-xs flex-shrink-0 relative overflow-visible"
          style={{
            background: `linear-gradient(135deg, ${letterObj.color}20 0%, ${letterObj.color}08 100%)`,
          }}
        >
          <div
            className="px-4 py-2 rounded-2xl flex items-baseline gap-1 shadow-sm border-2 border-white"
            style={{
              backgroundColor: `${letterObj.color}25`,
              boxShadow: `0 4px 0 ${letterObj.color}40`,
            }}
          >
            <span
              className="font-display font-black text-4xl sm:text-5xl leading-none drop-shadow-xs"
              style={{ color: crispColor }}
            >
              {letterObj.letter}
            </span>
            <span
              className="font-display font-bold text-2xl sm:text-3xl leading-none opacity-85 ml-0.5"
              style={{ color: crispColor }}
            >
              {letterObj.lowercase}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <img
              src="/assets/icon-tika-utama.png"
              alt="Tika Mascot"
              width={56}
              height={56}
              draggable="false"
              className="h-12 sm:h-14 w-auto object-contain object-bottom drop-shadow hidden sm:inline-block pointer-events-none select-none"
            />

            <button
              type="button"
              onClick={() => {
                clearTimers();
                playSfx("click");
                speakLetter(letterObj);
              }}
              aria-label={`Ulangi bunyi huruf ${letterObj.letter}`}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] border-b-4 border-[#D97706] text-[#92400E] font-display font-black text-xs sm:text-sm shadow-sm hover:-translate-y-0.5 active:border-b-0 active:translate-y-1 cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
            >
              <Volume2 size={16} aria-hidden="true" className="text-[#B45309]" />
              <span className="hidden sm:inline">Bunyi Huruf</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela detail huruf"
              className="w-9 h-9 rounded-full bg-gradient-to-b from-rose-400 to-rose-600 hover:from-rose-500 hover:to-rose-700 border-b-2 border-rose-800 text-white flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300"
            >
              <X size={18} aria-hidden="true" strokeWidth={2.8} />
            </button>
          </div>
        </div>

        {/* Single Large Hero Word & Illustration Card */}
        <div className="flex items-center justify-center my-auto py-2 sm:py-3 flex-1 min-h-0">
          <button
            key={primaryWord}
            type="button"
            onClick={handleWordClick}
            aria-label={`Contoh kata ${primaryWord}`}
            className={`group relative w-full max-w-xs sm:max-w-sm flex flex-col items-center justify-center gap-2 sm:gap-2.5 p-4 sm:p-5 rounded-3xl border-3 cursor-pointer transition-all select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 bg-gradient-to-b from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA]/75 border-orange-300 border-b-[7px] border-b-orange-400 shadow-md hover:-translate-y-1 hover:shadow-lg active:translate-y-1 active:border-b-[3px] ${
              isHighlighted
                ? "ring-4 ring-amber-400 ring-offset-2 -translate-y-1 scale-[1.03]"
                : ""
            }`}
          >
            <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 flex items-center justify-center p-2.5 bg-white/95 rounded-3xl shadow-inner border-2 border-white group-hover:scale-105 transition-transform">
              <WordIllustration
                illustrationKey={primaryIllustrationKey}
                word={primaryWord}
                color={crispColor}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-center">
              <span className="font-display font-black text-3xl sm:text-4xl leading-none drop-shadow-2xs">
                <span
                  className="inline-block transition-transform"
                  style={{ color: crispColor }}
                >
                  {initialLetter}
                </span>
                <span className="text-[#1E293B]">{remainingLetters}</span>
              </span>
            </div>

            <div
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-sans font-extrabold transition-colors shadow-2xs ${
                isHighlighted
                  ? "bg-[#1E293B] text-white"
                  : "bg-white/95 group-hover:bg-white text-slate-700 border border-slate-200"
              }`}
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>Dengar Kata</span>
            </div>
          </button>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-shrink-0 gap-2">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => onNavigate(-1)}
            aria-label="Huruf Sebelumnya"
            className={`flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm shadow-2xs transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
              currentIndex > 0
                ? "bg-white hover:bg-slate-50 border-2 border-slate-200 border-b-4 text-[#1B4965] cursor-pointer hover:-translate-x-0.5 active:translate-y-0.5"
                : "bg-slate-100 border-2 border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
            }`}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={handlePlayAllSequence}
            aria-label="Dengarkan nama huruf dan contoh kata secara berurutan"
            className={`flex items-center gap-2 px-4 sm:px-6 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm shadow-md cursor-pointer transition-transform border-b-4 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
              isSpeakingSequence
                ? "bg-gradient-to-b from-[#10B981] to-[#059669] text-white border-[#047857]"
                : "bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white border-[#0369A1]"
            }`}
          >
            <Play size={14} aria-hidden="true" className="fill-current" />
            <span>{isSpeakingSequence ? "Memutar Suara..." : "Dengarkan"}</span>
          </button>

          <button
            type="button"
            disabled={currentIndex >= 25}
            onClick={() => onNavigate(1)}
            aria-label="Huruf Selanjutnya"
            className={`flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm shadow-2xs transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
              currentIndex < 25
                ? "bg-white hover:bg-slate-50 border-2 border-slate-200 border-b-4 text-[#1B4965] cursor-pointer hover:translate-x-0.5 active:translate-y-0.5"
                : "bg-slate-100 border-2 border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
            }`}
          >
            <span className="hidden sm:inline">Selanjutnya</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// Grand Celebration Finale Overlay (Zero Star Icons, Zero Emojis)
function GrandCelebrationModal({ type, onReplaySong, onContinue }) {
  const isSongMilestone = type === "song";

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onContinue();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onContinue]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Perayaan selesai belajar huruf"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-auto select-none bg-slate-950/55"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: -12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center justify-center text-center px-8 py-7 max-w-md w-full bg-[#FFFDF9] rounded-[2rem] border-4 border-amber-300 border-b-8 border-b-amber-500 shadow-2xl ring-8 ring-amber-400/40"
      >
        <div className="w-24 h-24 mb-2 relative flex items-center justify-center">
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            <g stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round">
              <line x1="60" y1="12" x2="60" y2="4" strokeDasharray="3 3" />
              <line x1="95" y1="25" x2="102" y2="18" />
              <line x1="108" y1="60" x2="116" y2="60" strokeDasharray="3 3" />
              <line x1="95" y1="95" x2="102" y2="102" />
              <line x1="60" y1="108" x2="60" y2="116" strokeDasharray="3 3" />
              <line x1="25" y1="95" x2="18" y2="102" />
              <line x1="12" y1="60" x2="4" y2="60" strokeDasharray="3 3" />
              <line x1="25" y1="25" x2="18" y2="18" />
            </g>
            <circle cx="60" cy="8" r="3.5" fill="#38BDF8" />
            <circle cx="100" cy="20" r="4" fill="#F43F5E" />
            <circle cx="114" cy="60" r="3.5" fill="#34D399" />
            <circle cx="100" cy="100" r="4" fill="#FDE047" />
            <circle cx="20" cy="100" r="3.5" fill="#A78BFA" />
            <path d="M28 88 L46 38 L82 74 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
            <path d="M56 54 L66 36 L78 46 Z" fill="#F59E0B" />
            <circle cx="64" cy="60" r="14" fill="#FEF08A" stroke="#F59E0B" strokeWidth="3" />
          </svg>
        </div>

        <h2 className="font-display font-black text-2xl sm:text-3xl text-[#1B4965] mb-1">
          {isSongMilestone ? "Hore! Lagunya Selesai!" : "Hebat! Semua Huruf Selesai!"}
        </h2>
        <p className="font-sans font-semibold text-sm text-slate-600 mb-5">
          {isSongMilestone
            ? "Kamu sudah bernyanyi dari A sampai Z!"
            : "Kamu berhasil mengenal semua 26 huruf A sampai Z!"}
        </p>

        <div className="flex items-center justify-center gap-3 w-full">
          {isSongMilestone && (
            <button
              type="button"
              onClick={onReplaySong}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 border-b-4 border-orange-700 text-white font-display font-bold text-sm shadow-md cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5"
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Ulangi Lagu</span>
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-b-4 border-emerald-800 text-white font-display font-bold text-sm shadow-md cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <Check size={16} aria-hidden="true" />
            <span>Lanjut Main</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
