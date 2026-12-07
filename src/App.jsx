// src/App.jsx
// Main Application Routing, Audio & Game Providers for SAKA TIKA: Mengenal Huruf.
// STRICT ZERO EMOJIS POLICY: Only lucide-react icons or custom vector graphics.

import React, { Component, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { GameProvider } from "./context/GameContext.jsx";
import { AudioProvider } from "./context/AudioContext.jsx";
import TopControlBar from "./components/layout/TopControlBar.jsx";
import PageTransition from "./components/layout/PageTransition.jsx";
import SplashScreen from "./components/layout/SplashScreen.jsx";
import HomeView from "./views/HomeView.jsx";
import MainMenuView from "./views/MainMenuView.jsx";
import MengenalHurufView from "./views/modules/MengenalHurufView.jsx";
import MenulisHurufView from "./views/modules/MenulisHurufView.jsx";
import MelengkapiKataView from "./views/modules/MelengkapiKataView.jsx";
import TemukanHurufView from "./views/modules/TemukanHurufView.jsx";
import MengetikHurufView from "./views/modules/MengetikHurufView.jsx";

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6 text-center bg-[#FFFDF9] text-[#1B4965]">
          <p className="font-display font-bold text-xl">Halaman belum bisa dimuat.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full bg-[#0284C7] text-white font-display font-bold text-sm shadow cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return !sessionStorage.getItem("sakatika_intro_shown");
    } catch {
      return false;
    }
  });

  return (
    <Router>
      <GameProvider>
        <AudioProvider isIntroActive={showSplash}>
          <div className="w-screen h-screen max-h-screen overflow-hidden flex flex-col justify-between select-none relative bg-[#FFFDF9]">
            {/* Fullscreen Video Splash Screen (Runs once per session) */}
            <AnimatePresence>
              {showSplash && (
                <SplashScreen onFinish={() => setShowSplash(false)} />
              )}
            </AnimatePresence>

            <TopControlBar />
            <RouteErrorBoundary>
              <PageTransition>
                <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-between">
                  <Routes>
                    <Route path="/"                  element={<HomeView />} />
                    <Route path="/menu"               element={<MainMenuView />} />
                    <Route path="/mengenal-huruf"     element={<MengenalHurufView />} />
                    <Route path="/menulis-huruf"      element={<MenulisHurufView />} />
                    <Route path="/melengkapi-kata"    element={<MelengkapiKataView />} />
                    <Route path="/temukan-huruf"      element={<TemukanHurufView />} />
                    <Route path="/mengetik-huruf"     element={<MengetikHurufView />} />
                    <Route path="/mengetik"           element={<MengetikHurufView />} />
                    <Route path="*"                   element={<Navigate to="/" replace />} />
                  </Routes>
                </div>
              </PageTransition>
            </RouteErrorBoundary>
          </div>
        </AudioProvider>
      </GameProvider>
    </Router>
  );
}
