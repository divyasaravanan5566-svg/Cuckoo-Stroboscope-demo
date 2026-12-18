(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  let nextObjectId = 1;

  /**
   * Create a reusable game object with position, size, visibility, and update lifecycle.
   */
  function createGameObject(options = {}) {
    const id = options.id != null ? String(options.id) : `obj_${nextObjectId++}`;
    const type = typeof options.type === "string" ? options.type : "generic";

    let x = Number.isFinite(options.x) ? options.x : 0;
    let y = Number.isFinite(options.y) ? options.y : 0;
    let width = Number.isFinite(options.width) && options.width >= 0 ? options.width : 32;
    let height = Number.isFinite(options.height) && options.height >= 0 ? options.height : 32;
    let visible = options.visible !== undefined ? Boolean(options.visible) : true;
    let active = options.active !== undefined ? Boolean(options.active) : true;

    const color = options.color || "rgba(238, 242, 248, 0.14)";
    const strokeColor = options.strokeColor || "rgba(245, 185, 66, 0.65)";
    const interactionType =
      typeof options.interactionType === "string" ? options.interactionType : "none";
    const points = Number.isFinite(options.points)
      ? Math.max(0, Math.floor(options.points))
      : interactionType === "collectible"
        ? 100
        : 0;
    const removeOnCollect =
      options.removeOnCollect !== undefined ? Boolean(options.removeOnCollect) : true;
    let activated = Boolean(options.activated);

    const onUpdate = typeof options.onUpdate === "function" ? options.onUpdate : null;
    const onRender = typeof options.onRender === "function" ? options.onRender : null;
    const onInteract = typeof options.onInteract === "function" ? options.onInteract : null;

    const api = {
      get id() {
        return id;
      },
      get type() {
        return type;
      },
      setPosition(nextX, nextY) {
        if (Number.isFinite(nextX)) {
          x = nextX;
        }
        if (Number.isFinite(nextY)) {
          y = nextY;
        }
      },
      setSize(nextWidth, nextHeight) {
        if (Number.isFinite(nextWidth) && nextWidth >= 0) {
          width = nextWidth;
        }
        if (Number.isFinite(nextHeight) && nextHeight >= 0) {
          height = nextHeight;
        }
      },
      setVisible(nextVisible) {
        visible = Boolean(nextVisible);
      },
      isVisible() {
        return visible;
      },
      setActive(nextActive) {
        active = Boolean(nextActive);
      },
      isActive() {
        return active;
      },
      setActivated(nextActivated) {
        activated = Boolean(nextActivated);
      },
      isActivated() {
        return activated;
      },
      update(deltaSeconds, context) {
        if (!active || !onUpdate) {
          return;
        }
        onUpdate(api, deltaSeconds, context);
      },
      getSnapshot() {
        return {
          id,
          type,
          x,
          y,
          width,
          height,
          visible,
          active,
          activated,
          interactionType,
          points,
          removeOnCollect,
          color,
          strokeColor,
          onRender,
          onInteract,
        };
      },
    };

    return api;
  }

  /**
   * Manage multiple game objects for updating and rendering.
   */
  function createObjectManager() {
    const objects = [];
    const byId = new Map();

    function add(objectOrOptions) {
      const obj =
        objectOrOptions && typeof objectOrOptions.getSnapshot === "function"
          ? objectOrOptions
          : createGameObject(objectOrOptions);

      if (byId.has(obj.id)) {
        return byId.get(obj.id);
      }

      objects.push(obj);
      byId.set(obj.id, obj);
      return obj;
    }

    function remove(idOrObject) {
      const id =
        typeof idOrObject === "string"
          ? idOrObject
          : idOrObject && idOrObject.id;

      if (!id || !byId.has(id)) {
        return false;
      }

      byId.delete(id);
      const index = objects.findIndex((item) => item.id === id);
      if (index !== -1) {
        objects.splice(index, 1);
      }
      return true;
    }

    function getById(id) {
      return byId.get(id) || null;
    }

    function updateAll(deltaSeconds, context) {
      for (let i = 0; i < objects.length; i += 1) {
        objects[i].update(deltaSeconds, context);
      }
    }

    function getVisibleSnapshots() {
      const snapshots = [];
      for (let i = 0; i < objects.length; i += 1) {
        const snap = objects[i].getSnapshot();
        if (snap.visible) {
          snapshots.push(snap);
        }
      }
      return snapshots;
    }

    function clear() {
      objects.length = 0;
      byId.clear();
    }

    return {
      add,
      remove,
      getById,
      getAll: () => objects.slice(),
      getVisibleSnapshots,
      updateAll,
      clear,
      count: () => objects.length,
    };
  }

  CuckooGame.createGameObject = createGameObject;
  CuckooGame.createObjectManager = createObjectManager;
})();
