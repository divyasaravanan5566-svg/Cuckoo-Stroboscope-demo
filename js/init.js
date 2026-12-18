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

  function syncStrobeHud(strobeSnapshot, selectors) {
    const strobeEl = document.querySelector(selectors.strobeValue);
    if (strobeEl && strobeSnapshot) {
      strobeEl.textContent = `${strobeSnapshot.frequencyHz.toFixed(1)} Hz`;
    }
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
      !CuckooGame.createInputManager ||
      !CuckooGame.createStroboscopeEngine ||
      !CuckooGame.createPlayer ||
      !CuckooGame.createObjectManager ||
      !CuckooGame.collision ||
      !CuckooGame.createInteractionManager
    ) {
      return;
    }

    const {
      config,
      utils,
      renderer,
      state,
      STATES,
      createGameLoop,
      createInputManager,
      createStroboscopeEngine,
      createPlayer,
      createObjectManager,
      collision,
      createInteractionManager,
    } = CuckooGame;
    const target = utils.getCanvasContext(config.selectors.canvas);
    if (!target) {
      return;
    }

    const { canvas, ctx } = target;
    utils.setupCanvas(canvas, ctx, config.logicalWidth, config.logicalHeight);

    const strobe = createStroboscopeEngine(config);
    CuckooGame.strobe = strobe;

    const player = createPlayer(config);
    CuckooGame.player = player;

    const objects = createObjectManager();
    CuckooGame.objects = objects;

    const interaction = createInteractionManager({ state, objects });
    CuckooGame.interaction = interaction;

    renderer.render(
      ctx,
      config,
      state.getSnapshot(),
      0,
      strobe.getSnapshot(),
      player.getSnapshot(),
      objects.getVisibleSnapshots()
    );

    syncHud(state.getSnapshot(), config.selectors);
    syncStrobeHud(strobe.getSnapshot(), config.selectors);

    strobe.subscribe((strobeSnapshot) => {
      syncStrobeHud(strobeSnapshot, config.selectors);
    });

    state.subscribe((snapshot, prevSnapshot) => {
      syncHud(snapshot, config.selectors);
      if (
        snapshot.status === STATES.MENU ||
        (snapshot.status === STATES.PLAYING && prevSnapshot.status !== STATES.PAUSED)
      ) {
        strobe.reset();
        player.reset();
        interaction.reset();
      }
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
      onUpdate: (deltaSeconds, snapshot) => {
        const strobeSnapshot = strobe.update(deltaSeconds);
        const playerSnapshot = player.update(deltaSeconds, input, strobeSnapshot);
        objects.updateAll(deltaSeconds, {
          state: snapshot,
          strobe: strobeSnapshot,
          player: playerSnapshot,
          config,
        });
        const collisions = collision.detectPlayerCollisions(
          playerSnapshot,
          objects.getVisibleSnapshots()
        );
        CuckooGame.lastCollisions = collisions;
        interaction.processCollisions(collisions, {
          state: snapshot,
          strobe: strobeSnapshot,
          player: playerSnapshot,
          config,
        });
      },
      onRender: (deltaSeconds, snapshot) => {
        renderer.render(
          ctx,
          config,
          snapshot,
          deltaSeconds,
          strobe.getSnapshot(),
          player.getSnapshot(),
          objects.getVisibleSnapshots()
        );
      },
    });

    CuckooGame.loop = loop;
    loop.start();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
