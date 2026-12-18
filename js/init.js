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

  function updateGameplay(_deltaSeconds, _snapshot) {
    // Gameplay systems will run here when status === STATES.PLAYING.
  }

  function init() {
    const CuckooGame = window.CuckooGame;
    if (
      !CuckooGame ||
      !CuckooGame.config ||
      !CuckooGame.utils ||
      !CuckooGame.renderer ||
      !CuckooGame.state ||
      !CuckooGame.STATES ||
      !CuckooGame.createGameLoop ||
      !CuckooGame.createInputManager
    ) {
      return;
    }

    const { config, utils, renderer, state, STATES, createGameLoop, createInputManager } =
      CuckooGame;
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

    const input = createInputManager({
      state,
      STATES,
      canvas,
      config,
    });
    input.attach();
    input.bindButton(config.selectors.startButton, CuckooGame.INPUT_ACTIONS.START);
    CuckooGame.input = input;

    const loop = createGameLoop({
      state,
      STATES,
      config,
      onUpdate: updateGameplay,
      onRender: (deltaSeconds, snapshot) => {
        renderer.render(ctx, config, snapshot, deltaSeconds);
      },
    });

    CuckooGame.loop = loop;
    loop.start();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
