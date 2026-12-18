(() => {
  "use strict";

  const CuckooGame = (window.CuckooGame = window.CuckooGame || {});

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function normalizeAngle(angle) {
    let a = angle;
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function rotateTowards(current, target, maxStep) {
    const diff = normalizeAngle(target - current);
    if (Math.abs(diff) <= maxStep) {
      return target;
    }
    return normalizeAngle(current + Math.sign(diff) * maxStep);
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

    const animConfig = playerConfig.animation || {};
    const rotationSpeed = Number.isFinite(animConfig.rotationSpeed) ? animConfig.rotationSpeed : 12;
    const idleBreathSpeed = Number.isFinite(animConfig.idleBreathSpeed) ? animConfig.idleBreathSpeed : 3.2;
    const idleBreathAmp = Number.isFinite(animConfig.idleBreathAmplitude) ? animConfig.idleBreathAmplitude : 0.08;
    const walkCycleSpeed = Number.isFinite(animConfig.walkCycleSpeed) ? animConfig.walkCycleSpeed : 14;
    const walkBobAmp = Number.isFinite(animConfig.walkBobAmplitude) ? animConfig.walkBobAmplitude : 2.5;
    const walkStretchAmp = Number.isFinite(animConfig.walkStretchAmplitude) ? animConfig.walkStretchAmplitude : 0.1;
    const strobePulseBoost = Number.isFinite(animConfig.strobePulseBoost) ? animConfig.strobePulseBoost : 0.18;

    let x = startX;
    let y = startY;
    let vx = 0;
    let vy = 0;
    let facingAngle = -Math.PI / 2;
    let targetAngle = -Math.PI / 2;
    let isMoving = false;
    let idleTime = 0;
    let walkTime = 0;
    let strobeGlow = 0;
    let scaleX = 1;
    let scaleY = 1;
    let bobOffsetY = 0;
    let stridePhase = 0;

    function clampToBounds() {
      x = clamp(x, minX, maxX);
      y = clamp(y, minY, maxY);
    }

    function updateAnimation(deltaSeconds, moving, strobeSnapshot) {
      facingAngle = rotateTowards(facingAngle, targetAngle, rotationSpeed * deltaSeconds);
      strobeGlow = strobeSnapshot && Number.isFinite(strobeSnapshot.flashIntensity)
        ? clamp(strobeSnapshot.flashIntensity, 0, 1)
        : 0;

      const strobeScale = 1 + strobeGlow * strobePulseBoost;

      if (moving) {
        walkTime += deltaSeconds * walkCycleSpeed;
        stridePhase = Math.sin(walkTime);
        const stretch = Math.sin(walkTime * 2) * walkStretchAmp;
        scaleX = (1 + stretch) * strobeScale;
        scaleY = (1 - stretch) * strobeScale;
        bobOffsetY = -Math.abs(stridePhase) * walkBobAmp;
      } else {
        idleTime += deltaSeconds * idleBreathSpeed;
        stridePhase = 0;
        const breath = Math.sin(idleTime) * idleBreathAmp;
        scaleX = (1 + breath) * strobeScale;
        scaleY = (1 + breath) * strobeScale;
        bobOffsetY = Math.sin(idleTime) * 1.2;
      }
    }

    function update(deltaSeconds, input, strobeSnapshot) {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0 || !input) {
        vx = 0;
        vy = 0;
        isMoving = false;
        return getSnapshot();
      }

      const left = input.isKeyDown("ArrowLeft") || input.isKeyDown("KeyA");
      const right = input.isKeyDown("ArrowRight") || input.isKeyDown("KeyD");
      const up = input.isKeyDown("ArrowUp") || input.isKeyDown("KeyW");
      const down = input.isKeyDown("ArrowDown") || input.isKeyDown("KeyS");

      let dirX = (right ? 1 : 0) - (left ? 1 : 0);
      let dirY = (down ? 1 : 0) - (up ? 1 : 0);

      isMoving = dirX !== 0 || dirY !== 0;

      if (isMoving) {
        const length = Math.hypot(dirX, dirY);
        dirX /= length;
        dirY /= length;
        targetAngle = Math.atan2(dirY, dirX);
      }

      vx = dirX * speed;
      vy = dirY * speed;

      x += vx * deltaSeconds;
      y += vy * deltaSeconds;
      clampToBounds();

      updateAnimation(deltaSeconds, isMoving, strobeSnapshot);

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
      targetAngle = -Math.PI / 2;
      isMoving = false;
      idleTime = 0;
      walkTime = 0;
      strobeGlow = 0;
      scaleX = 1;
      scaleY = 1;
      bobOffsetY = 0;
      stridePhase = 0;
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
        targetAngle,
        isMoving,
        animation: {
          state: isMoving ? "walking" : "idle",
          scaleX,
          scaleY,
          bobOffsetY,
          stridePhase,
          strobeGlow,
        },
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
