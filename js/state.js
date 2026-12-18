(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  const STATES = Object.freeze({
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "game_over",
  });

  const VALID_STATES = new Set(Object.values(STATES));

  function createStateManager(initialConfig = {}) {
    const defaultScore = Number.isFinite(initialConfig.initialScore)
      ? Math.max(0, initialConfig.initialScore)
      : 0;
    const defaultLevel = Number.isInteger(initialConfig.initialLevel) && initialConfig.initialLevel >= 1
      ? initialConfig.initialLevel
      : 1;

    const current = {
      status: STATES.MENU,
      score: defaultScore,
      level: defaultLevel,
    };

    const listeners = new Set();

    function getSnapshot() {
      return {
        status: current.status,
        score: current.score,
        level: current.level,
      };
    }

    function notify(prevSnapshot) {
      const snapshot = getSnapshot();
      listeners.forEach((listener) => {
        listener(snapshot, prevSnapshot);
      });
    }

    function setState(nextStatus) {
      if (!VALID_STATES.has(nextStatus) || current.status === nextStatus) {
        return false;
      }
      const prev = getSnapshot();
      current.status = nextStatus;
      notify(prev);
      return true;
    }

    function setScore(nextScore) {
      if (!Number.isFinite(nextScore)) {
        return false;
      }
      const clamped = Math.max(0, Math.floor(nextScore));
      if (current.score === clamped) {
        return false;
      }
      const prev = getSnapshot();
      current.score = clamped;
      notify(prev);
      return true;
    }

    function addScore(points) {
      if (!Number.isFinite(points)) {
        return false;
      }
      return setScore(current.score + points);
    }

    function setLevel(nextLevel) {
      if (!Number.isInteger(nextLevel) || nextLevel < 1 || current.level === nextLevel) {
        return false;
      }
      const prev = getSnapshot();
      current.level = nextLevel;
      notify(prev);
      return true;
    }

    function nextLevel() {
      return setLevel(current.level + 1);
    }

    function startNewGame() {
      const prev = getSnapshot();
      current.status = STATES.PLAYING;
      current.score = defaultScore;
      current.level = defaultLevel;
      notify(prev);
    }

    function pauseGame() {
      if (current.status !== STATES.PLAYING) {
        return false;
      }
      return setState(STATES.PAUSED);
    }

    function resumeGame() {
      if (current.status !== STATES.PAUSED) {
        return false;
      }
      return setState(STATES.PLAYING);
    }

    function endGame() {
      if (current.status !== STATES.PLAYING && current.status !== STATES.PAUSED) {
        return false;
      }
      return setState(STATES.GAME_OVER);
    }

    function returnToMenu() {
      return setState(STATES.MENU);
    }

    function reset() {
      const prev = getSnapshot();
      current.status = STATES.MENU;
      current.score = defaultScore;
      current.level = defaultLevel;
      notify(prev);
    }

    function subscribe(listener) {
      if (typeof listener !== "function") {
        return () => {};
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }

    return {
      getSnapshot,
      getStatus: () => current.status,
      getScore: () => current.score,
      getLevel: () => current.level,
      setState,
      setScore,
      addScore,
      setLevel,
      nextLevel,
      startNewGame,
      pauseGame,
      resumeGame,
      endGame,
      returnToMenu,
      reset,
      subscribe,
    };
  }

  CuckooGame.STATES = STATES;
  CuckooGame.createStateManager = createStateManager;
  CuckooGame.state = createStateManager(CuckooGame.config);
})();
