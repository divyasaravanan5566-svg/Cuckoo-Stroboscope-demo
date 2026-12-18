(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  /**
   * Create a requestAnimationFrame-driven game loop connected to the state manager.
   * Gameplay updates run only when state.getStatus() === STATES.PLAYING.
   */
  function createGameLoop({ state, STATES, config = {}, onUpdate, onRender }) {
    const maxDeltaSeconds =
      Number.isFinite(config.maxDeltaSeconds) && config.maxDeltaSeconds > 0
        ? config.maxDeltaSeconds
        : 0.1;

    let rafId = null;
    let lastTimestamp = null;
    let running = false;

    function computeDeltaSeconds(timestamp) {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
        return 0;
      }

      const rawDelta = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      if (!Number.isFinite(rawDelta) || rawDelta < 0) {
        return 0;
      }

      return Math.min(rawDelta, maxDeltaSeconds);
    }

    function update(deltaSeconds, snapshot) {
      if (snapshot.status !== STATES.PLAYING) {
        return;
      }

      if (typeof onUpdate === "function") {
        onUpdate(deltaSeconds, snapshot);
      }
    }

    function render(deltaSeconds, snapshot) {
      if (typeof onRender === "function") {
        onRender(deltaSeconds, snapshot);
      }
    }

    function frame(timestamp) {
      if (!running) {
        return;
      }

      const deltaSeconds = computeDeltaSeconds(timestamp);
      const snapshot = state.getSnapshot();

      update(deltaSeconds, snapshot);
      render(deltaSeconds, snapshot);

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running) {
        return;
      }
      running = true;
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      lastTimestamp = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    return {
      start,
      stop,
      update,
      render,
      isRunning: () => running,
    };
  }

  CuckooGame.createGameLoop = createGameLoop;
})();
