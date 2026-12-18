(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  CuckooGame.config = {
    logicalWidth: 800,
    logicalHeight: 500,
    gridStep: 40,
    gridColor: "rgba(255, 255, 255, 0.04)",
    ringRadius: 130,
    ringColor: "rgba(245, 185, 66, 0.18)",
    ringLineWidth: 2,
    initialScore: 0,
    initialLevel: 1,
    maxDeltaSeconds: 0.1,
    stroboscope: {
      minFrequencyHz: 1,
      maxFrequencyHz: 30,
      defaultFrequencyHz: 8,
      dutyCycle: 0.25,
      afterglowDecayRate: 10,
      flashOverlayAlpha: 0.22,
      ringActiveGlowAlpha: 0.75,
    },
    player: {
      startX: 400,
      startY: 250,
      radius: 16,
      speed: 260,
      boundaryPadding: 12,
      fillColor: "#eef2f8",
      strokeColor: "#f5b942",
      animation: {
        rotationSpeed: 12,
        idleBreathSpeed: 3.2,
        idleBreathAmplitude: 0.08,
        walkCycleSpeed: 14,
        walkBobAmplitude: 2.5,
        walkStretchAmplitude: 0.1,
        strobePulseBoost: 0.18,
      },
    },
    selectors: {
      canvas: "#game-canvas",
      scoreValue: "#score-value",
      levelValue: "#level-value",
      strobeValue: "#strobe-value",
      startButton: "#start-btn",
    },
  };
})();
