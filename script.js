(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const GameConfig = {
    logicalWidth: 800,
    logicalHeight: 500,
  };

  function setupCanvas() {
    if (!canvas || !ctx) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = GameConfig.logicalWidth * dpr;
    canvas.height = GameConfig.logicalHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderBasicScreen() {
    if (!ctx) {
      return;
    }

    const { logicalWidth: w, logicalHeight: h } = GameConfig;

    ctx.clearRect(0, 0, w, h);

    // Subtle background grid for the game stage
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;
    const step = 40;

    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center reference ring for future stroboscope / clock placement
    ctx.strokeStyle = "rgba(245, 185, 66, 0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 130, 0, Math.PI * 2);
    ctx.stroke();
  }

  function init() {
    setupCanvas();
    renderBasicScreen();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
