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
    selectors: {
      canvas: "#game-canvas",
      scoreValue: "#score-value",
      levelValue: "#level-value",
      startButton: "#start-btn",
    },
  };
})();
