// src/context/GameContext.jsx
// SAKA TIKA Centralized Game State & Carousel Active Module Memory
// STRICT ZERO EMOJIS POLICY: Only custom vector graphics or lucide-react.
// Session-scoped storage so closing the app/tab resets all progress back to 0.

import { createContext, useState, useEffect, useCallback, useMemo, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const GameContext = createContext();

const STORAGE_KEYS_TO_CLEAR = [
  "saka_tika_progress",
  "saka_tika_discovered",
  "saka_tika_carousel_idx",
  "saka_tika_menulis_paired_step",
  "saka_tika_menulis_upper_unlocked",
  "saka_tika_menulis_lower_unlocked",
  "saka_tika_bgm",
  "saka_tika_sfx",
  "sakatika_intro_shown",
  "saka_tika_splash_seen",
];

function clearLegacyLocalProgress() {
  try {
    STORAGE_KEYS_TO_CLEAR.forEach((key) => {
      localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors
  }
}

// Route-to-module index lookup table for instant synchronization
export const MODULE_ROUTE_INDEX_MAP = {
  "/mengenal-huruf": 0,
  "/menulis-huruf": 1,
  "/temukan-huruf": 2,
  "/mengetik-huruf": 3,
  "/mengetik": 3,
  "/melengkapi-kata": 4,
};

export function GameProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Clear any legacy persistent localStorage progress on app startup
  useEffect(() => {
    clearLegacyLocalProgress();
  }, []);

  const [moduleProgress, setModuleProgress] = useState(() => {
    try {
      const stored = sessionStorage.getItem("saka_tika_progress");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [discoveredLetters, setDiscoveredLetters] = useState(() => {
    try {
      const stored = sessionStorage.getItem("saka_tika_discovered");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [activeCarouselIndex, setActiveCarouselIndexState] = useState(() => {
    try {
      const initialRoute = window?.location?.pathname;
      if (initialRoute && typeof MODULE_ROUTE_INDEX_MAP[initialRoute] === "number") {
        return MODULE_ROUTE_INDEX_MAP[initialRoute];
      }
      const stored = sessionStorage.getItem("saka_tika_carousel_idx");
      const parsed = Number(stored);
      return Number.isInteger(parsed) && parsed >= 0 && parsed <= 4 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const setActiveCarouselIndex = useCallback((index) => {
    const num = Number(index);
    const validIdx = Number.isFinite(num) ? Math.max(0, Math.min(4, Math.floor(num))) : 0;
    setActiveCarouselIndexState(validIdx);
    try {
      sessionStorage.setItem("saka_tika_carousel_idx", String(validIdx));
    } catch {
      // Ignore sessionStorage errors
    }
  }, []);

  useEffect(() => {
    const routeIndex = MODULE_ROUTE_INDEX_MAP[location.pathname];
    if (typeof routeIndex === "number") {
      setActiveCarouselIndexState(routeIndex);
      try {
        sessionStorage.setItem("saka_tika_carousel_idx", String(routeIndex));
      } catch {
        // Ignore sessionStorage errors
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    try {
      sessionStorage.setItem("saka_tika_progress", JSON.stringify(moduleProgress));
    } catch {
      // Ignore storage errors
    }
  }, [moduleProgress]);

  useEffect(() => {
    try {
      sessionStorage.setItem("saka_tika_discovered", JSON.stringify(discoveredLetters));
    } catch {
      // Ignore storage errors
    }
  }, [discoveredLetters]);

  // Backward compatibility no-op for sub-modules
  const addStars = useCallback(() => {}, []);

  const resetProgress = useCallback(() => {
    setModuleProgress({});
    setDiscoveredLetters([]);
    setActiveCarouselIndexState(0);
    clearLegacyLocalProgress();
    try {
      STORAGE_KEYS_TO_CLEAR.forEach((key) => {
        sessionStorage.removeItem(key);
      });
    } catch {
      // Ignore storage errors
    }
  }, []);

  const discoverLetter = useCallback((letter) => {
    setDiscoveredLetters((prev) => {
      if (prev.includes(letter)) return prev;
      return [...prev, letter];
    });
  }, []);

  const isLetterDiscovered = useCallback(
    (letter) => discoveredLetters.includes(letter),
    [discoveredLetters]
  );

  const navigateTo = useCallback((path) => navigate(path), [navigate]);

  const currentModule = location.pathname.split("/")[1] || "home";

  const value = useMemo(
    () => ({
      stars: 0,
      addStars,
      resetProgress,
      navigateTo,
      currentModule,
      moduleProgress,
      setModuleProgress,
      discoveredLetters,
      discoverLetter,
      isLetterDiscovered,
      activeCarouselIndex,
      setActiveCarouselIndex,
    }),
    [
      addStars,
      resetProgress,
      navigateTo,
      currentModule,
      moduleProgress,
      discoveredLetters,
      discoverLetter,
      isLetterDiscovered,
      activeCarouselIndex,
      setActiveCarouselIndex,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => useContext(GameContext);
