(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  const ACTIONS = Object.freeze({
    START: "start",
    PAUSE: "pause",
    RESUME: "resume",
    MENU: "menu",
  });

  /**
   * Create a modular keyboard & mouse input manager with reusable state controls.
   * Guards against duplicate event listener registration.
   */
  function createInputManager({ state, STATES, canvas, config = {} }) {
    const pressedKeys = new Set();
    const actionListeners = new Set();
    const boundButtons = new Map();

    const mouse = {
      x: 0,
      y: 0,
      isDown: false,
    };

    let attached = false;

    function emitAction(action, source) {
      actionListeners.forEach((listener) => {
        listener(action, source, state.getSnapshot());
      });
    }

    function triggerStart(source = "api") {
      const status = state.getStatus();
      if (status !== STATES.MENU && status !== STATES.GAME_OVER) {
        return false;
      }
      state.startNewGame();
      emitAction(ACTIONS.START, source);
      return true;
    }

    function triggerPause(source = "api") {
      if (!state.pauseGame()) {
        return false;
      }
      emitAction(ACTIONS.PAUSE, source);
      return true;
    }

    function triggerResume(source = "api") {
      if (!state.resumeGame()) {
        return false;
      }
      emitAction(ACTIONS.RESUME, source);
      return true;
    }

    function triggerTogglePause(source = "api") {
      const status = state.getStatus();
      if (status === STATES.PLAYING) {
        return triggerPause(source);
      }
      if (status === STATES.PAUSED) {
        return triggerResume(source);
      }
      return false;
    }

    function triggerMenu(source = "api") {
      const status = state.getStatus();
      if (status === STATES.MENU) {
        return false;
      }
      if (!state.returnToMenu()) {
        return false;
      }
      emitAction(ACTIONS.MENU, source);
      return true;
    }

    function runAction(action, source) {
      switch (action) {
        case ACTIONS.START:
          return triggerStart(source);
        case ACTIONS.PAUSE:
          return triggerPause(source);
        case ACTIONS.RESUME:
          return triggerResume(source);
        case ACTIONS.MENU:
          return triggerMenu(source);
        default:
          return false;
      }
    }

    function updateMousePosition(event) {
      if (!canvas) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const logicalWidth = config.logicalWidth || rect.width;
      const logicalHeight = config.logicalHeight || rect.height;

      mouse.x = ((event.clientX - rect.left) / rect.width) * logicalWidth;
      mouse.y = ((event.clientY - rect.top) / rect.height) * logicalHeight;
    }

    function handleKeyDown(event) {
      pressedKeys.add(event.code);

      if (event.repeat) {
        return;
      }

      const status = state.getStatus();

      if (event.code === "Enter" || event.code === "Space") {
        if (status === STATES.MENU || status === STATES.GAME_OVER) {
          event.preventDefault();
          triggerStart("keyboard");
        } else if (status === STATES.PAUSED) {
          event.preventDefault();
          triggerResume("keyboard");
        }
        return;
      }

      if (event.code === "KeyP" || event.code === "Escape") {
        if (status === STATES.PLAYING || status === STATES.PAUSED) {
          event.preventDefault();
          triggerTogglePause("keyboard");
        }
        return;
      }

      if (event.code === "KeyM") {
        if (status === STATES.PAUSED || status === STATES.GAME_OVER) {
          event.preventDefault();
          triggerMenu("keyboard");
        }
      }
    }

    function handleKeyUp(event) {
      pressedKeys.delete(event.code);
    }

    function handleMouseMove(event) {
      updateMousePosition(event);
    }

    function handleMouseDown(event) {
      updateMousePosition(event);
      mouse.isDown = true;
    }

    function handleMouseUp(event) {
      updateMousePosition(event);
      mouse.isDown = false;
    }

    function handleWindowBlur() {
      pressedKeys.clear();
      mouse.isDown = false;
    }

    function attach() {
      if (attached) {
        return;
      }
      attached = true;

      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("keyup", handleKeyUp);
      window.addEventListener("blur", handleWindowBlur);

      if (canvas) {
        canvas.addEventListener("mousemove", handleMouseMove);
        canvas.addEventListener("mousedown", handleMouseDown);
      }
      window.addEventListener("mouseup", handleMouseUp);
    }

    function detach() {
      if (!attached) {
        return;
      }
      attached = false;

      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleWindowBlur);

      if (canvas) {
        canvas.removeEventListener("mousemove", handleMouseMove);
        canvas.removeEventListener("mousedown", handleMouseDown);
      }
      window.removeEventListener("mouseup", handleMouseUp);

      boundButtons.forEach((handler, element) => {
        element.removeEventListener("click", handler);
      });
      boundButtons.clear();

      pressedKeys.clear();
      mouse.isDown = false;
    }

    function bindButton(elementOrSelector, action) {
      const element =
        typeof elementOrSelector === "string"
          ? document.querySelector(elementOrSelector)
          : elementOrSelector;

      if (!element || boundButtons.has(element)) {
        return false;
      }

      const onClick = () => {
        runAction(action, "mouse");
      };

      boundButtons.set(element, onClick);
      element.addEventListener("click", onClick);
      return true;
    }

    function subscribeAction(listener) {
      if (typeof listener !== "function") {
        return () => {};
      }
      actionListeners.add(listener);
      return () => {
        actionListeners.delete(listener);
      };
    }

    return {
      ACTIONS,
      attach,
      detach,
      bindButton,
      subscribeAction,
      triggerStart,
      triggerPause,
      triggerResume,
      triggerTogglePause,
      triggerMenu,
      isKeyDown: (code) => pressedKeys.has(code),
      getMouseState: () => ({ x: mouse.x, y: mouse.y, isDown: mouse.isDown }),
      isAttached: () => attached,
    };
  }

  CuckooGame.INPUT_ACTIONS = ACTIONS;
  CuckooGame.createInputManager = createInputManager;
})();
