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
   * Draw synchronized stroboscope flash pulse and timing ring effects.
   */
  function drawStrobeEffects(ctx, config, strobeSnapshot) {
    if (!strobeSnapshot) {
      return;
    }

    const { logicalWidth: width, logicalHeight: height, ringRadius, stroboscope = {} } = config;
    const centerX = width / 2;
    const centerY = height / 2;
    const intensity = strobeSnapshot.flashIntensity || 0;

    if (intensity > 0.005) {
      const overlayAlpha = (stroboscope.flashOverlayAlpha || 0.22) * intensity;
      const radial = ctx.createRadialGradient(
        centerX,
        centerY,
        ringRadius * 0.25,
        centerX,
        centerY,
        Math.max(width, height) * 0.65
      );
      radial.addColorStop(0, `rgba(245, 185, 66, ${overlayAlpha})`);
      radial.addColorStop(1, "rgba(245, 185, 66, 0)");

      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      const ringAlpha = (stroboscope.ringActiveGlowAlpha || 0.75) * intensity;
      ctx.save();
      ctx.strokeStyle = `rgba(245, 185, 66, ${ringAlpha})`;
      ctx.lineWidth = (config.ringLineWidth || 2) + 3 * intensity;
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle strobe phase sweep arc around the reference ring
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + strobeSnapshot.phase * Math.PI * 2;
    ctx.save();
    ctx.strokeStyle = strobeSnapshot.isFlashing
      ? "rgba(245, 185, 66, 0.9)"
      : "rgba(245, 185, 66, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius + 8, startAngle, endAngle);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw the player marker and facing indicator on the game stage.
   */
  function drawPlayer(ctx, config, playerSnapshot) {
    if (!playerSnapshot) {
      return;
    }

    const playerConfig = config.player || {};
    const fillColor = playerConfig.fillColor || "#eef2f8";
    const strokeColor = playerConfig.strokeColor || "#f5b942";
    const { x, y, radius, facingAngle } = playerSnapshot;

    ctx.save();
    ctx.translate(x, y);

    // Outer accent ring
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner body
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, radius * 0.45), 0, Math.PI * 2);
    ctx.fill();

    // Facing direction indicator
    const tipX = Math.cos(facingAngle) * (radius - 2);
    const tipY = Math.sin(facingAngle) * (radius - 2);
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Frame render entry point called by the game loop.
   * @param {CanvasRenderingContext2D} ctx
   * @param {typeof CuckooGame.config} config
   * @param {{ status: string, score: number, level: number }} _stateSnapshot
   * @param {number} _deltaSeconds
   * @param {object} [strobeSnapshot]
   * @param {object} [playerSnapshot]
   */
  function render(ctx, config, _stateSnapshot, _deltaSeconds, strobeSnapshot, playerSnapshot) {
    renderBasicScreen(ctx, config);
    drawStrobeEffects(ctx, config, strobeSnapshot);
    drawPlayer(ctx, config, playerSnapshot);
  }

  CuckooGame.renderer = {
    drawGrid,
    drawReferenceRing,
    drawStrobeEffects,
    drawPlayer,
    renderBasicScreen,
    render,
  };
})();
