(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  /**
   * Check intersection between two circles { x, y, radius }.
   */
  function circleToCircle(a, b) {
    if (!a || !b) {
      return false;
    }
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const radii = (a.radius || 0) + (b.radius || 0);
    return dx * dx + dy * dy <= radii * radii;
  }

  /**
   * Check intersection between two center-anchored rectangles { x, y, width, height }.
   */
  function rectToRect(a, b) {
    if (!a || !b) {
      return false;
    }
    const halfWA = (a.width || 0) / 2;
    const halfHA = (a.height || 0) / 2;
    const halfWB = (b.width || 0) / 2;
    const halfHB = (b.height || 0) / 2;

    return (
      Math.abs(a.x - b.x) <= halfWA + halfWB &&
      Math.abs(a.y - b.y) <= halfHA + halfHB
    );
  }

  /**
   * Check intersection between a circle { x, y, radius }
   * and a center-anchored rectangle { x, y, width, height }.
   */
  function circleToRect(circle, rect) {
    if (!circle || !rect) {
      return false;
    }
    const halfW = (rect.width || 0) / 2;
    const halfH = (rect.height || 0) / 2;
    const minX = rect.x - halfW;
    const maxX = rect.x + halfW;
    const minY = rect.y - halfH;
    const maxY = rect.y + halfH;

    const closestX = Math.min(Math.max(circle.x, minX), maxX);
    const closestY = Math.min(Math.max(circle.y, minY), maxY);

    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const radius = circle.radius || 0;

    return dx * dx + dy * dy <= radius * radius;
  }

  /**
   * Check collision between the player snapshot and a game object snapshot.
   */
  function checkPlayerObjectCollision(playerSnapshot, objectSnapshot) {
    if (!playerSnapshot || !objectSnapshot || !objectSnapshot.visible) {
      return false;
    }

    if (objectSnapshot.shape === "circle") {
      const objRadius =
        Number.isFinite(objectSnapshot.radius)
          ? objectSnapshot.radius
          : Math.min(objectSnapshot.width || 0, objectSnapshot.height || 0) / 2;
      return circleToCircle(playerSnapshot, {
        x: objectSnapshot.x,
        y: objectSnapshot.y,
        radius: objRadius,
      });
    }

    return circleToRect(playerSnapshot, objectSnapshot);
  }

  /**
   * Detect collisions between the player and an array of game object snapshots.
   * Returns an array of colliding object snapshots and optionally invokes onCollision.
   */
  function detectPlayerCollisions(playerSnapshot, objectSnapshots, onCollision) {
    const hits = [];
    if (!playerSnapshot || !Array.isArray(objectSnapshots) || objectSnapshots.length === 0) {
      return hits;
    }

    for (let i = 0; i < objectSnapshots.length; i += 1) {
      const obj = objectSnapshots[i];
      if (!obj || obj.active === false) {
        continue;
      }

      if (checkPlayerObjectCollision(playerSnapshot, obj)) {
        hits.push(obj);
        if (typeof onCollision === "function") {
          onCollision(obj, playerSnapshot);
        }
      }
    }

    return hits;
  }

  CuckooGame.collision = {
    circleToCircle,
    rectToRect,
    circleToRect,
    checkPlayerObjectCollision,
    detectPlayerCollisions,
  };
})();
