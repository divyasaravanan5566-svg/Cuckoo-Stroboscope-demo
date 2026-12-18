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
   * Draw the animated player marker, stride/idle motion, smooth rotation,
   * and strobe-synchronized halo on the game stage.
   */
  function drawPlayer(ctx, config, playerSnapshot, strobeSnapshot) {
    if (!playerSnapshot) {
      return;
    }

    const playerConfig = config.player || {};
    const fillColor = playerConfig.fillColor || "#eef2f8";
    const strokeColor = playerConfig.strokeColor || "#f5b942";
    const { x, y, radius, facingAngle, animation = {} } = playerSnapshot;

    const scaleX = Number.isFinite(animation.scaleX) ? animation.scaleX : 1;
    const scaleY = Number.isFinite(animation.scaleY) ? animation.scaleY : 1;
    const bobOffsetY = Number.isFinite(animation.bobOffsetY) ? animation.bobOffsetY : 0;
    const stridePhase = Number.isFinite(animation.stridePhase) ? animation.stridePhase : 0;
    const strobeIntensity =
      strobeSnapshot && Number.isFinite(strobeSnapshot.flashIntensity)
        ? strobeSnapshot.flashIntensity
        : animation.strobeGlow || 0;

    ctx.save();
    ctx.translate(x, y + bobOffsetY);

    // Strobe-synchronized outer halo
    if (strobeIntensity > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(245, 185, 66, ${0.55 * strobeIntensity})`;
      ctx.lineWidth = 2 + 2 * strobeIntensity;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 5 + 4 * strobeIntensity, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Smoothly rotated & squashed/stretched player body
    ctx.rotate(facingAngle);
    ctx.scale(scaleX, scaleY);

    // Walking stride pips on left/right flanks
    if (animation.state === "walking") {
      const strideOffset = stridePhase * 5;
      ctx.fillStyle = `rgba(245, 185, 66, ${0.65 + 0.35 * strobeIntensity})`;
      ctx.beginPath();
      ctx.arc(strideOffset, -radius * 0.75, 2.5, 0, Math.PI * 2);
      ctx.arc(-strideOffset, radius * 0.75, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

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

    // Facing direction indicator (aligned along local +X after rotation)
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(radius - 2, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draw all visible reusable game objects on the stage.
   */
  function drawGameObjects(ctx, config, objectSnapshots, strobeSnapshot) {
    if (!Array.isArray(objectSnapshots) || objectSnapshots.length === 0) {
      return;
    }

    const strobeBoost =
      strobeSnapshot && Number.isFinite(strobeSnapshot.flashIntensity)
        ? strobeSnapshot.flashIntensity
        : 0;

    for (let i = 0; i < objectSnapshots.length; i += 1) {
      const obj = objectSnapshots[i];
      if (!obj || !obj.visible) {
        continue;
      }

      if (typeof obj.onRender === "function") {
        obj.onRender(ctx, obj, config, strobeSnapshot);
        continue;
      }

      const halfW = obj.width / 2;
      const halfH = obj.height / 2;

      ctx.save();
      ctx.translate(obj.x, obj.y);
      ctx.fillStyle = obj.activated
        ? "rgba(245, 185, 66, 0.28)"
        : obj.color || "rgba(238, 242, 248, 0.14)";
      ctx.strokeStyle = obj.activated
        ? "rgba(245, 185, 66, 0.95)"
        : obj.strokeColor || "rgba(245, 185, 66, 0.65)";
      ctx.lineWidth = (obj.activated ? 2.5 : 1.5) + strobeBoost * 1.5;

      ctx.beginPath();
      ctx.rect(-halfW, -halfH, obj.width, obj.height);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * Frame render entry point called by the game loop.
   * @param {CanvasRenderingContext2D} ctx
   * @param {typeof CuckooGame.config} config
   * @param {{ status: string, score: number, level: number }} _stateSnapshot
   * @param {number} _deltaSeconds
   * @param {object} [strobeSnapshot]
   * @param {object} [playerSnapshot]
   * @param {Array<object>} [objectSnapshots]
   */
  function render(
    ctx,
    config,
    _stateSnapshot,
    _deltaSeconds,
    strobeSnapshot,
    playerSnapshot,
    objectSnapshots
  ) {
    renderBasicScreen(ctx, config);
    drawStrobeEffects(ctx, config, strobeSnapshot);
    drawGameObjects(ctx, config, objectSnapshots, strobeSnapshot);
    drawPlayer(ctx, config, playerSnapshot, strobeSnapshot);
  }

  CuckooGame.renderer = {
    drawGrid,
    drawReferenceRing,
    drawStrobeEffects,
    drawGameObjects,
    drawPlayer,
    renderBasicScreen,
    render,
  };
})();
