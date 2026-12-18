(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Core stroboscope engine managing flash frequency, cycle phase, timing,
   * and synchronized visual intensity.
   */
  function createStroboscopeEngine(config = {}) {
    const strobeConfig = config.stroboscope || {};
    const minHz = Number.isFinite(strobeConfig.minFrequencyHz) ? strobeConfig.minFrequencyHz : 1;
    const maxHz = Number.isFinite(strobeConfig.maxFrequencyHz) ? strobeConfig.maxFrequencyHz : 30;
    const defaultHz = Number.isFinite(strobeConfig.defaultFrequencyHz)
      ? clamp(strobeConfig.defaultFrequencyHz, minHz, maxHz)
      : 8;
    const defaultDutyCycle = Number.isFinite(strobeConfig.dutyCycle)
      ? clamp(strobeConfig.dutyCycle, 0.05, 0.95)
      : 0.25;
    const decayRate = Number.isFinite(strobeConfig.afterglowDecayRate)
      ? Math.max(0.1, strobeConfig.afterglowDecayRate)
      : 10;

    let frequencyHz = defaultHz;
    let dutyCycle = defaultDutyCycle;
    let phase = 0;
    let isFlashing = false;
    let flashIntensity = 0;
    let flashCount = 0;
    let elapsedTime = 0;
    let justTriggered = false;

    const listeners = new Set();

    function getSnapshot() {
      return {
        frequencyHz,
        periodSeconds: 1 / frequencyHz,
        dutyCycle,
        phase,
        isFlashing,
        flashIntensity,
        flashCount,
        elapsedTime,
        justTriggered,
      };
    }

    function notify() {
      const snapshot = getSnapshot();
      listeners.forEach((listener) => {
        listener(snapshot);
      });
    }

    function setFrequency(nextHz) {
      if (!Number.isFinite(nextHz)) {
        return false;
      }
      const clamped = clamp(nextHz, minHz, maxHz);
      if (clamped === frequencyHz) {
        return false;
      }
      frequencyHz = clamped;
      notify();
      return true;
    }

    function adjustFrequency(deltaHz) {
      if (!Number.isFinite(deltaHz)) {
        return false;
      }
      return setFrequency(frequencyHz + deltaHz);
    }

    function setDutyCycle(nextDutyCycle) {
      if (!Number.isFinite(nextDutyCycle)) {
        return false;
      }
      const clamped = clamp(nextDutyCycle, 0.05, 0.95);
      if (clamped === dutyCycle) {
        return false;
      }
      dutyCycle = clamped;
      notify();
      return true;
    }

    function update(deltaSeconds) {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        justTriggered = false;
        return getSnapshot();
      }

      elapsedTime += deltaSeconds;

      const prevPhase = phase;
      const totalCycles = phase + deltaSeconds * frequencyHz;
      const completedCycles = Math.floor(totalCycles);
      phase = totalCycles - completedCycles;

      const wasFlashing = isFlashing;
      isFlashing = phase < dutyCycle;

      // Detect flash onset on cycle wrap or entering the active duty window
      justTriggered = completedCycles > 0 || (!wasFlashing && isFlashing && prevPhase >= dutyCycle);
      if (completedCycles > 0) {
        flashCount += completedCycles;
      } else if (!wasFlashing && isFlashing) {
        flashCount += 1;
      }

      if (isFlashing) {
        flashIntensity = 1;
      } else {
        flashIntensity = Math.max(0, flashIntensity * Math.exp(-decayRate * deltaSeconds));
      }

      return getSnapshot();
    }

    function reset() {
      phase = 0;
      isFlashing = false;
      flashIntensity = 0;
      flashCount = 0;
      elapsedTime = 0;
      justTriggered = false;
      notify();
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
      getFrequency: () => frequencyHz,
      getDutyCycle: () => dutyCycle,
      getSnapshot,
      setFrequency,
      adjustFrequency,
      setDutyCycle,
      update,
      reset,
      subscribe,
    };
  }

  CuckooGame.createStroboscopeEngine = createStroboscopeEngine;
})();
