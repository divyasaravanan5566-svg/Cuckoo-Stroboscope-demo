(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  /**
   * Look up a canvas element and its 2D rendering context.
   * @param {string} selector
   * @returns {{ canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D } | null}
   */
  function getCanvasContext(selector) {
    const canvas = document.querySelector(selector);
    if (!(canvas instanceof HTMLCanvasElement)) {
      return null;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return null;
    }

    return { canvas, ctx };
  }

  /**
   * Scale canvas backing store for devicePixelRatio while keeping logical coordinates.
   * @param {HTMLCanvasElement} canvas
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} logicalWidth
   * @param {number} logicalHeight
   */
  function setupCanvas(canvas, ctx, logicalWidth, logicalHeight) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = logicalWidth * dpr;
    canvas.height = logicalHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  CuckooGame.utils = {
    getCanvasContext,
    setupCanvas,
  };
})();
