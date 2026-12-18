(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Create the player entity with position, velocity, speed, boundaries,
   * and keyboard movement updates.
   */
  function createPlayer(config = {}) {
    const logicalWidth = Number.isFinite(config.logicalWidth) ? config.logicalWidth : 800;
    const logicalHeight = Number.isFinite(config.logicalHeight) ? config.logicalHeight : 500;
    const playerConfig = config.player || {};

    const radius = Number.isFinite(playerConfig.radius) && playerConfig.radius > 0
      ? playerConfig.radius
      : 16;
    const padding = Number.isFinite(playerConfig.boundaryPadding) && playerConfig.boundaryPadding >= 0
      ? playerConfig.boundaryPadding
      : 12;

    const minX = radius + padding;
    const maxX = Math.max(minX, logicalWidth - radius - padding);
    const minY = radius + padding;
    const maxY = Math.max(minY, logicalHeight - radius - padding);

    const startX = clamp(
      Number.isFinite(playerConfig.startX) ? playerConfig.startX : logicalWidth / 2,
      minX,
      maxX
    );
    const startY = clamp(
      Number.isFinite(playerConfig.startY) ? playerConfig.startY : logicalHeight / 2,
      minY,
      maxY
    );

    let speed = Number.isFinite(playerConfig.speed) && playerConfig.speed >= 0
      ? playerConfig.speed
      : 260;

    let x = startX;
    let y = startY;
    let vx = 0;
    let vy = 0;
    let facingAngle = -Math.PI / 2;

    function clampToBounds() {
      x = clamp(x, minX, maxX);
      y = clamp(y, minY, maxY);
    }

    function update(deltaSeconds, input) {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0 || !input) {
        vx = 0;
        vy = 0;
        return getSnapshot();
      }

      const left = input.isKeyDown("ArrowLeft") || input.isKeyDown("KeyA");
      const right = input.isKeyDown("ArrowRight") || input.isKeyDown("KeyD");
      const up = input.isKeyDown("ArrowUp") || input.isKeyDown("KeyW");
      const down = input.isKeyDown("ArrowDown") || input.isKeyDown("KeyS");

      let dirX = (right ? 1 : 0) - (left ? 1 : 0);
      let dirY = (down ? 1 : 0) - (up ? 1 : 0);

      if (dirX !== 0 || dirY !== 0) {
        const length = Math.hypot(dirX, dirY);
        dirX /= length;
        dirY /= length;
        facingAngle = Math.atan2(dirY, dirX);
      }

      vx = dirX * speed;
      vy = dirY * speed;

      x += vx * deltaSeconds;
      y += vy * deltaSeconds;
      clampToBounds();

      return getSnapshot();
    }

    function setPosition(nextX, nextY) {
      if (Number.isFinite(nextX)) {
        x = nextX;
      }
      if (Number.isFinite(nextY)) {
        y = nextY;
      }
      clampToBounds();
    }

    function setSpeed(nextSpeed) {
      if (Number.isFinite(nextSpeed) && nextSpeed >= 0) {
        speed = nextSpeed;
      }
    }

    function reset() {
      x = startX;
      y = startY;
      vx = 0;
      vy = 0;
      facingAngle = -Math.PI / 2;
    }

    function getSnapshot() {
      return {
        x,
        y,
        vx,
        vy,
        radius,
        speed,
        facingAngle,
        bounds: { minX, maxX, minY, maxY },
      };
    }

    return {
      update,
      setPosition,
      setSpeed,
      reset,
      getSnapshot,
    };
  }

  CuckooGame.createPlayer = createPlayer;
})();
