(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  /**
   * Draw the subtle background grid on the game stage.
   */
  function drawGrid(ctx, width, height, step, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  /**
   * Draw the center reference ring for future stroboscope / clock placement.
   */
  function drawReferenceRing(ctx, centerX, centerY, radius, color, lineWidth) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  /**
   * Render the initial placeholder game screen.
   * @param {CanvasRenderingContext2D} ctx
   * @param {typeof CuckooGame.config} config
   */
  function renderBasicScreen(ctx, config) {
    const {
      logicalWidth: width,
      logicalHeight: height,
      gridStep,
      gridColor,
      ringRadius,
      ringColor,
      ringLineWidth,
    } = config;

    ctx.clearRect(0, 0, width, height);
    drawGrid(ctx, width, height, gridStep, gridColor);
    drawReferenceRing(ctx, width / 2, height / 2, ringRadius, ringColor, ringLineWidth);
  }

  /**
   * Frame render entry point called by the game loop.
   * @param {CanvasRenderingContext2D} ctx
   * @param {typeof CuckooGame.config} config
   * @param {{ status: string, score: number, level: number }} _stateSnapshot
   * @param {number} _deltaSeconds
   */
  function render(ctx, config, _stateSnapshot, _deltaSeconds) {
    renderBasicScreen(ctx, config);
  }

  CuckooGame.renderer = {
    drawGrid,
    drawReferenceRing,
    renderBasicScreen,
    render,
  };
})();
