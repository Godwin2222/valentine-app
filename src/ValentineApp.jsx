import React, { useEffect, useRef, useState, useCallback } from "react";
import confetti from "canvas-confetti";


// -----------------------------
// Constants & helpers
// -----------------------------
const MAX_NO_ATTEMPTS = 6;
const PADDING = 20;

const getRandomPosition = (container, btn) => {
  const maxLeft = container.width - btn.width - PADDING;
  const maxTop = container.height - btn.height - PADDING;

  return {
    left: Math.random() * Math.max(maxLeft, 0),
    top: Math.random() * Math.max(maxTop, 0),
  };
};

// -----------------------------
// Component
// -----------------------------
export default function ValentineApp() {
  const containerRef = useRef(null);
  const noBtnRef = useRef(null);
  const confettiIntervalRef = useRef(null);
  const audioRef = useRef(null);

  // -----------------------------
  // State
  // -----------------------------
  const [noPosition, setNoPosition] = useState({ top: 0, left: 0 });
  const [isRunaway, setIsRunaway] = useState(false);
  const [hoverCount, setHoverCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [showLove, setShowLove] = useState(false);

  // -----------------------------
  // Initial layout sync
  // Ensures Yes + No start side-by-side
  // -----------------------------
  useEffect(() => {
    if (!containerRef.current || !noBtnRef.current) return;

    const container = containerRef.current.getBoundingClientRect();
    const btn = noBtnRef.current.getBoundingClientRect();

    setNoPosition({
      top: btn.top - container.top,
      left: btn.left - container.left,
    });
  }, []);

  // -----------------------------
  // Reset app (after warning)
  // -----------------------------
  const resetApp = useCallback(() => {
    setNoPosition({ top: 0, left: 0 });
    setIsRunaway(false);
    setHoverCount(0);
    setShowWarning(false);
  }, []);

  // -----------------------------
  // Runaway button logic
  // -----------------------------
  const moveNoButton = useCallback(() => {
    if (showWarning || showLove) return;

    setHoverCount((prev) => {
      const next = prev + 1;
      if (next >= MAX_NO_ATTEMPTS) setShowWarning(true);
      return next;
    });

    if (!containerRef.current || !noBtnRef.current) return;

    const container = containerRef.current.getBoundingClientRect();
    const btn = noBtnRef.current.getBoundingClientRect();

    setIsRunaway(true);
    setNoPosition(getRandomPosition(container, btn));
  }, [showWarning, showLove]);

  // -----------------------------
  // Confetti celebration
  // -----------------------------
  const startMegaConfetti = useCallback(() => {
    confetti({
      particleCount: 300,
      spread: 160,
      startVelocity: 45,
      scalar: 1.8,
      origin: { y: 0.6 },
    });

    confettiIntervalRef.current = setInterval(() => {
      confetti({
        particleCount: 20,
        startVelocity: 15,
        gravity: 0.6,
        ticks: 500,
        scalar: 2.2,
        shapes: ["square"],
        origin: { x: Math.random(), y: -0.2 },
      });

      confetti({
        particleCount: 6,
        startVelocity: 10,
        gravity: 0.3,
        ticks: 600,
        scalar: 3,
        shapes: ["circle"],
        origin: { x: Math.random(), y: -0.3 },
      });
    }, 220);
  }, []);

  // -----------------------------
  // Yes button handler
  // -----------------------------
  const handleYesClick = useCallback(() => {
    if (showLove) return;

    setShowLove(true);
    startMegaConfetti();

    if (!audioRef.current) {
      audioRef.current = new Audio("/love-song.mp3");
      audioRef.current.loop = true;
      audioRef.current.volume = 0.7;
    }

    audioRef.current.play().catch(() => {});
  }, [showLove, startMegaConfetti]);

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div
      ref={containerRef}
      className="min-h-screen w-full relative flex items-center justify-center bg-gradient-to-br from-pink-200 via-pink-100 to-pink-300 font-sans overflow-hidden"
    >
      {/* WARNING MODAL */}
      {showWarning && !showLove && (
        <div
          className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={resetApp}
        >
          <div
            className="bg-purple-100/70 backdrop-blur-md rounded-2xl p-10 max-w-lg w-[90%] text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-red-500 text-4xl font-semibold mb-6">
              Stop messing with me! 😾
            </h2>
            <img
              src="/stop-messing-with-me.png"
              alt="Angry cat"
              className="w-full max-h-[60vh] object-contain rounded-xl border-4 border-red-400"
            />
          </div>
        </div>
      )}

      {/* LOVE MODAL */}
      {showLove && (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-pink-100/70 backdrop-blur-md rounded-2xl p-12 max-w-lg w-[90%] text-center shadow-2xl">
            <h2 className="text-pink-600 text-4xl font-semibold mb-6">
              I love you my angel 💖
            </h2>
            <img
              src="/flower.png"
              alt="Flower"
              className="w-full max-h-[60vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      {/* MAIN UI */}
      {!showWarning && !showLove && (
        <div className="text-center z-10">
          <h1 className="text-pink-600 text-2xl md:text-3xl font-medium mb-10">
            Will you be my valentine? <span className="ml-1">🌹</span>
          </h1>

          <div className="flex items-center justify-center gap-6">
            <button
              onClick={handleYesClick}
              className="px-10 py-3 rounded-full bg-green-500 text-white font-medium shadow-md transition-transform duration-150 active:scale-90"
            >
              Yes
            </button>

            <button
              ref={noBtnRef}
              onMouseEnter={moveNoButton}
              onTouchStart={(e) => {
                e.preventDefault();
                moveNoButton();
              }}
              style={
                isRunaway
                  ? {
                      position: "absolute",
                      top: noPosition.top,
                      left: noPosition.left,
                      transition: "top 0.25s ease, left 0.25s ease",
                    }
                  : {}
              }
              className="px-10 py-3 rounded-full bg-red-500 text-white font-medium shadow-md z-50 transition-transform duration-150 active:scale-90"
            >
              No
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
