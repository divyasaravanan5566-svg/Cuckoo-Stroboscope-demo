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
    selectors: {
      canvas: "#game-canvas",
    },
  };
})();
