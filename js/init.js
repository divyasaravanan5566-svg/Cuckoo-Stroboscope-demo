(() => {
  "use strict";

  function init() {
    const CuckooGame = window.CuckooGame;
    if (!CuckooGame || !CuckooGame.config || !CuckooGame.utils || !CuckooGame.renderer) {
      return;
    }

    const { config, utils, renderer } = CuckooGame;
    const target = utils.getCanvasContext(config.selectors.canvas);
    if (!target) {
      return;
    }

    const { canvas, ctx } = target;
    utils.setupCanvas(canvas, ctx, config.logicalWidth, config.logicalHeight);
    renderer.renderBasicScreen(ctx, config);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
