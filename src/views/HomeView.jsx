// src/views/HomeView.jsx
// SAKA TIKA: Welcome Home View with Oversized 3D Candy Title, 3D Play & 1-Click Exit CTAs, and Flanking Mascots.
// STRICT ZERO EMOJIS POLICY: Only lucide-react icons or custom vector graphics.

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { LogOut, Play } from "lucide-react";
import { useGame } from "../context/GameContext.jsx";
import { useAudio } from "../context/AudioContext.jsx";
import { playXylophoneNote } from "../utils/soundSynthesizer.js";
import { speakHomeIntro } from "../utils/speechEngine.js";
import GameLandscapeBackground from "../components/background/GameLandscapeBackground.jsx";
import SakaMascot from "../components/illustrations/SakaMascot.jsx";
import TikaMascot from "../components/illustrations/TikaMascot.jsx";

// Candy letter definitions for 3D SAKA TIKA title with ascending musical notes C5-C6
const CANDY_TITLE = [
  { char: "S", color: "#F48B94", border: "#D94E5C", tilt: "-rotate-3", noteIdx: 0 },
  { char: "A", color: "#F9D968", border: "#D4A017", tilt: "rotate-2", noteIdx: 1 },
  { char: "K", color: "#95D5B2", border: "#40916C", tilt: "-rotate-2", noteIdx: 2 },
  { char: "A", color: "#F4978E", border: "#D65A4F", tilt: "rotate-3", noteIdx: 3 },
  { char: " ", color: "transparent", border: "transparent", tilt: "", noteIdx: -1 },
  { char: "T", color: "#8FB8ED", border: "#3B74C4", tilt: "-rotate-3", noteIdx: 4 },
  { char: "I", color: "#F48B94", border: "#D94E5C", tilt: "rotate-1", noteIdx: 5 },
  { char: "K", color: "#F4978E", border: "#D65A4F", tilt: "-rotate-2", noteIdx: 6 },
  { char: "A", color: "#F9D968", border: "#D4A017", tilt: "rotate-3", noteIdx: 7 },
];

export default function HomeView() {
  const { navigateTo, resetProgress } = useGame();
  const { playSfx } = useAudio();

  const [sakaHopping, setSakaHopping] = useState(false);
  const [sakaBubble, setSakaBubble] = useState(false);
  const [tikaHopping, setTikaHopping] = useState(false);
  const [tikaBubble, setTikaBubble] = useState(false);
  const [activeLetterGlow, setActiveLetterGlow] = useState(null);
  const [sparkles, setSparkles] = useState([]);

  const handleStart = () => {
    playSfx("fanfare");
    speakHomeIntro();
    navigateTo("/menu");
  };

  // Direct 1-click application/browser close with full level & progress reset to 0
  const handleExit = () => {
    playSfx("click");
    resetProgress();
    try {
      window.electronAPI?.quit?.();
      window.electronAPI?.close?.();
      window.tauri?.process?.exit?.(0);
    } catch {
      // Desktop bridge unavailable in browser environment
    }
    try {
      window.opener = null;
      window.open("", "_self");
      window.close();
    } catch {
      // Browser may block script-initiated tab close
    }
    try {
      window.location.replace("about:blank");
    } catch {
      window.location.href = "about:blank";
    }
  };

  const handleSakaInteract = () => {
    playSfx("hover");
    setSakaHopping(true);
    setSakaBubble(true);
    setTimeout(() => setSakaHopping(false), 500);
    setTimeout(() => setSakaBubble(false), 2500);
  };

  const handleTikaInteract = () => {
    playSfx("hover");
    setTikaHopping(true);
    setTikaBubble(true);
    setTimeout(() => setTikaHopping(false), 500);
    setTimeout(() => setTikaBubble(false), 2500);
  };

  const handleLetterClick = (letterIdx, noteIdx) => {
    if (noteIdx >= 0) {
      playXylophoneNote(noteIdx);
    }
    setActiveLetterGlow(letterIdx);
    setTimeout(() => {
      setActiveLetterGlow((cur) => (cur === letterIdx ? null : cur));
    }, 600);
  };

  const handleSceneClick = useCallback((e) => {
    const targetTag = e.target.tagName.toLowerCase();
    if (targetTag === "button" || targetTag === "input" || targetTag === "a") return;

    const sparkleId = Date.now() + Math.random();
    const count = 5;
    const colors = ["#F48B94", "#F9D968", "#95D5B2", "#8FB8ED", "#C078FF"];
    const newParticles = Array.from({ length: count }).map((_, i) => ({
      id: `${sparkleId}-${i}`,
      x: e.clientX,
      y: e.clientY,
      targetX: e.clientX + (Math.random() - 0.5) * 60,
      targetY: e.clientY - (20 + Math.random() * 45),
      color: colors[i % colors.length],
      scale: 0.6 + Math.random() * 0.7,
    }));

    setSparkles((prev) => [...prev, ...newParticles]);

    setTimeout(() => {
      setSparkles((prev) => prev.filter((p) => !p.id.startsWith(`${sparkleId}`)));
    }, 700);
  }, []);

  return (
    <main
      onClick={handleSceneClick}
      className="relative z-10 flex flex-col h-full w-full max-h-screen overflow-hidden justify-between select-none"
    >
      {/* 1. Scenery Background Layer with Ambient Depth */}
      <GameLandscapeBackground bgImage="/assets/bg-utama-baru.jpg" />

      {/* 2. Click Sparkles Particle Layer */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        {sparkles.map((sparkle) => (
          <motion.div
            key={sparkle.id}
            initial={{ x: sparkle.x, y: sparkle.y, scale: 0.2, opacity: 1 }}
            animate={{ x: sparkle.targetX, y: sparkle.targetY, scale: sparkle.scale, opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="absolute -top-3 -left-3 pointer-events-none"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill={sparkle.color}>
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z" />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* 3. Character Staging: Saka (Left Grassy Hill) */}
      <div
        onClick={handleSakaInteract}
        onMouseEnter={handleSakaInteract}
        className="absolute left-8 md:left-14 bottom-7 z-20 cursor-pointer select-none"
        title="Sentuh Saka untuk menyapa!"
      >
        <SakaMascot
          isHopping={sakaHopping}
          showBubble={sakaBubble}
          speechText="Ayo belajar huruf!"
        />
      </div>

      {/* 4. Character Staging: Tika (Right Grassy Hill) */}
      <div
        onClick={handleTikaInteract}
        onMouseEnter={handleTikaInteract}
        className="absolute right-10 md:right-16 bottom-8 z-20 cursor-pointer select-none"
        title="Sentuh Tika untuk menyapa!"
      >
        <TikaMascot
          isHopping={tikaHopping}
          showBubble={tikaBubble}
          speechText="Siap bermain?"
        />
      </div>

      {/* 5. Center Stage: Oversized Hero Title & Direct Play/Exit Actions */}
      <div className="relative z-20 flex-1 min-h-0 flex flex-col items-center justify-center text-center px-4 max-w-6xl mx-auto my-auto w-full">
        {/* Luminous warm golden-white backlight behind SAKA TIKA for clear separation against rainbow sky */}
        <div className="relative flex items-center justify-center mb-3 sm:mb-4 px-4 sm:px-8 py-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-8 -inset-y-5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,253,240,0.92)_0%,rgba(254,243,199,0.68)_48%,rgba(255,255,255,0)_76%)] blur-md"
          />

          <div className="relative z-10 flex items-center justify-center flex-wrap sm:flex-nowrap gap-2 md:gap-3">
            {CANDY_TITLE.map((item, idx) => {
              if (item.char === " ") {
                return <div key={idx} className="w-3 sm:w-5 md:w-7 shrink-0" />;
              }
              const isGlowing = activeLetterGlow === idx;

              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ scale: 1.1, rotate: idx % 2 === 0 ? -3 : 3, y: -5 }}
                  whileTap={{ scale: 0.92, y: 2 }}
                  animate={isGlowing ? { scale: [1, 1.22, 1], y: [0, -10, 0] } : {}}
                  transition={{ type: "spring", stiffness: 500, damping: 15 }}
                  onClick={() => handleLetterClick(idx, item.noteIdx)}
                  style={{
                    backgroundColor: item.color,
                    borderBottomColor: item.border,
                  }}
                  className={`relative overflow-hidden w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-2xl md:rounded-3xl border-4 border-white border-b-[8px] flex items-center justify-center drop-shadow-[0_10px_20px_rgba(14,116,144,0.35)] cursor-pointer select-none transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${item.tilt}`}
                  aria-label={`Huruf ${item.char}`}
                >
                  {/* Glossy top inner sheen */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1.5 top-1 h-1/3 rounded-t-xl md:rounded-t-2xl bg-gradient-to-b from-white/50 to-transparent"
                  />
                  {/* Golden Ring Glow on Click */}
                  {isGlowing && (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 1 }}
                      animate={{ scale: 1.6, opacity: 0 }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className="absolute inset-0 rounded-2xl md:rounded-3xl border-2 border-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.85)] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10 font-display font-black text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-none drop-shadow-[0_3px_0_rgba(15,23,42,0.35)] pointer-events-none">
                    {item.char}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Bold Subtitle Directly Beneath SAKA TIKA */}
        <h1 className="font-display font-extrabold text-2xl md:text-3xl lg:text-4xl text-[#1E293B] mb-6 sm:mb-8 leading-tight tracking-tight drop-shadow-[0_2px_10px_rgba(255,255,255,0.98)]">
          Mengenal Huruf
        </h1>

        {/* Center Action Buttons: Primary Arcade 3D PLAY & Direct 1-Click Keluar */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.96, y: 3 }}
            animate={{ scale: [1, 1.03, 1] }}
            transition={{
              scale: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
              default: { type: "spring", stiffness: 450, damping: 16 },
            }}
            onClick={handleStart}
            aria-label="Mulai Bermain"
            className="relative px-10 py-3.5 sm:px-12 sm:py-4 md:px-14 md:py-5 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-200 border-b-[7px] border-b-orange-700 shadow-[0_14px_28px_rgba(234,88,12,0.38)] cursor-pointer select-none overflow-hidden flex items-center justify-center gap-2.5 sm:gap-3.5 active:border-b-2 active:translate-y-1.5 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
          >
            <motion.span
              className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/45 to-transparent skew-x-[-22deg] pointer-events-none"
              animate={{ x: ["-160%", "320%"] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.3, ease: "easeInOut" }}
            />
            <Play size={26} aria-hidden="true" className="fill-white text-white drop-shadow-sm pointer-events-none" />
            <span className="font-display font-black text-2xl sm:text-3xl md:text-3xl text-white tracking-wider drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)] pointer-events-none">
              PLAY
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95, y: 2 }}
            transition={{ type: "spring", stiffness: 450, damping: 16 }}
            onClick={handleExit}
            aria-label="Keluar Permainan"
            className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-full bg-gradient-to-b from-rose-500 to-rose-600 border-2 border-rose-200 border-b-[5px] border-b-rose-800 shadow-lg text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:border-b-2 active:translate-y-1 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
          >
            <LogOut size={19} aria-hidden="true" className="stroke-[2.5]" />
            <span>Keluar</span>
          </motion.button>
        </div>
      </div>
    </main>
  );
}
