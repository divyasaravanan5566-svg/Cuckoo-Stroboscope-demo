(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  /**
   * Manage player-object interactions: collecting, activating, removing objects,
   * and updating score on collection.
   */
  function createInteractionManager({ state, objects }) {
    const activeContacts = new Set();

    function resolveObject(idOrObject) {
      if (!idOrObject) {
        return null;
      }
      if (typeof idOrObject === "string") {
        return objects.getById(idOrObject);
      }
      if (typeof idOrObject.getSnapshot === "function") {
        return idOrObject;
      }
      if (idOrObject.id) {
        return objects.getById(idOrObject.id);
      }
      return null;
    }

    function removeObject(idOrObject) {
      const obj = resolveObject(idOrObject);
      if (!obj) {
        return false;
      }
      activeContacts.delete(obj.id);
      return objects.remove(obj.id);
    }

    function collectObject(idOrObject, context = {}) {
      const obj = resolveObject(idOrObject);
      if (!obj || !obj.isActive()) {
        return false;
      }

      const snap = obj.getSnapshot();
      if (snap.points > 0 && state) {
        state.addScore(snap.points);
      }

      if (typeof snap.onInteract === "function") {
        snap.onInteract(obj, context);
      }

      if (snap.removeOnCollect) {
        removeObject(obj);
      } else {
        obj.setActive(false);
        obj.setVisible(false);
      }

      return true;
    }

    function activateObject(idOrObject, context = {}) {
      const obj = resolveObject(idOrObject);
      if (!obj || !obj.isActive()) {
        return false;
      }

      const snap = obj.getSnapshot();
      if (typeof obj.setActivated === "function") {
        obj.setActivated(true);
      }

      if (typeof snap.onInteract === "function") {
        snap.onInteract(obj, context);
      }

      return true;
    }

    function processCollisions(collidingSnapshots, context = {}) {
      const currentIds = new Set();
      if (Array.isArray(collidingSnapshots)) {
        for (let i = 0; i < collidingSnapshots.length; i += 1) {
          if (collidingSnapshots[i] && collidingSnapshots[i].id) {
            currentIds.add(collidingSnapshots[i].id);
          }
        }
      }

      // Clear contacts that are no longer overlapping
      activeContacts.forEach((id) => {
        if (!currentIds.has(id)) {
          activeContacts.delete(id);
        }
      });

      const handled = [];
      if (!Array.isArray(collidingSnapshots)) {
        return handled;
      }

      for (let i = 0; i < collidingSnapshots.length; i += 1) {
        const snap = collidingSnapshots[i];
        if (!snap || !snap.id) {
          continue;
        }

        if (snap.interactionType === "collectible") {
          if (collectObject(snap.id, context)) {
            handled.push({ id: snap.id, action: "collected", points: snap.points });
          }
          continue;
        }

        if (snap.interactionType === "activatable") {
          if (!activeContacts.has(snap.id)) {
            activeContacts.add(snap.id);
            if (activateObject(snap.id, context)) {
              handled.push({ id: snap.id, action: "activated" });
            }
          }
          continue;
        }

        if (typeof snap.onInteract === "function" && !activeContacts.has(snap.id)) {
          activeContacts.add(snap.id);
          const obj = resolveObject(snap.id);
          if (obj) {
            snap.onInteract(obj, context);
            handled.push({ id: snap.id, action: "interacted" });
          }
        }
      }

      return handled;
    }

    function reset() {
      activeContacts.clear();
    }

    return {
      collectObject,
      activateObject,
      removeObject,
      processCollisions,
      reset,
    };
  }

  CuckooGame.createInteractionManager = createInteractionManager;
})();
