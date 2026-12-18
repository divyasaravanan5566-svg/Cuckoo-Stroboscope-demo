(() => {
  "use strict";

  function syncHud(snapshot, selectors) {
    const scoreEl = document.querySelector(selectors.scoreValue);
    if (scoreEl) {
      scoreEl.textContent = String(snapshot.score);
    }

    const levelEl = document.querySelector(selectors.levelValue);
    if (levelEl) {
      levelEl.textContent = String(snapshot.level);
    }
  }

  function init() {
    const CuckooGame = window.CuckooGame;
    if (
      !CuckooGame ||
      !CuckooGame.config ||
      !CuckooGame.utils ||
      !CuckooGame.renderer ||
      !CuckooGame.state
    ) {
      return;
    }

    const { config, utils, renderer, state } = CuckooGame;
    const target = utils.getCanvasContext(config.selectors.canvas);
    if (!target) {
      return;
    }

    const { canvas, ctx } = target;
    utils.setupCanvas(canvas, ctx, config.logicalWidth, config.logicalHeight);
    renderer.renderBasicScreen(ctx, config);

    syncHud(state.getSnapshot(), config.selectors);
    state.subscribe((snapshot) => {
      syncHud(snapshot, config.selectors);
    });
  }

  window.addEventListener("DOMContentLoaded", init);
})();
