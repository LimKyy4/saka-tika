// src/components/illustrations/WordIllustration.jsx
// SAKA TIKA: Lightweight 512x512 WebP Renderer for All Vocabulary Words & Mini-Game Extras.
// STRICT ZERO EMOJIS POLICY: Only pure bitmap <img> assets and clean UI fallbacks.

import { useState, useEffect } from "react";

const ALIAS_MAP = {
  eskrim: "es_krim",
  "es krim": "es_krim",
  kupukupu: "kupu_kupu",
  "kupu-kupu": "kupu_kupu",
  xray: "x_ray",
  "x-ray": "x_ray",
  quiche: "quetzal",
  xenon: "xilofon",
  zirah: "zeppelin",
};

export function normalizeIllustrationKey(raw) {
  const cleaned = String(raw || "").toLowerCase().trim();
  if (!cleaned) return "";
  if (Object.prototype.hasOwnProperty.call(ALIAS_MAP, cleaned)) {
    return ALIAS_MAP[cleaned];
  }
  return cleaned.replace(/[\s-]+/g, "_").replace(/[^a-z0-9_]/g, "");
}

export default function WordIllustration({
  illustrationKey,
  wordKey,
  word,
  color,
  className = "",
}) {
  const primaryKey = normalizeIllustrationKey(illustrationKey || wordKey || word);
  const wordSlug = normalizeIllustrationKey(word);

  const [activeKey, setActiveKey] = useState(primaryKey || wordSlug);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setActiveKey(primaryKey || wordSlug);
    setHasError(false);
  }, [primaryKey, wordSlug]);

  const handleImgError = () => {
    if (wordSlug && activeKey !== wordSlug) {
      setActiveKey(wordSlug);
      return;
    }
    setHasError(true);
  };

  const fallbackInitial = (word || activeKey || "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <div className={`relative flex items-center justify-center select-none overflow-hidden ${className}`}>
      {!hasError && activeKey ? (
        <img
          src={`/assets/illustrations/${activeKey}.webp`}
          alt={word || activeKey}
          width={512}
          height={512}
          draggable="false"
          loading="eager"
          onError={handleImgError}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div
          style={{ backgroundColor: color || "#38BDF8" }}
          className="w-full h-full rounded-2xl border-2 border-white flex items-center justify-center shadow-sm"
        >
          <span className="font-display font-black text-2xl text-white leading-none">
            {fallbackInitial}
          </span>
        </div>
      )}
    </div>
  );
}
