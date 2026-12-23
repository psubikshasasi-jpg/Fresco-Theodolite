/**
 * Fresco Theodolite — 2D HTML5 Canvas Platformer Foundation
 * Modular architecture: InputHandler, BackgroundRenderer, Platform, Player, Game
 */

class InputHandler {
  constructor() {
    this.keys = new Set();

    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
  }

  isLeft() {
    return this.keys.has("ArrowLeft") || this.keys.has("KeyA");
  }

  isRight() {
    return this.keys.has("ArrowRight") || this.keys.has("KeyD");
  }

  isJump() {
    return this.keys.has("ArrowUp") || this.keys.has("KeyW") || this.keys.has("Space");
  }

  isReset() {
    return this.keys.has("KeyR");
  }

  isAimUp() {
    return this.keys.has("KeyQ");
  }

  isAimDown() {
    return this.keys.has("KeyE");
  }
}

class BackgroundRenderer {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  draw(ctx) {
    // 1. Warm cathedral dome atmosphere
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    skyGrad.addColorStop(0, "#3b2e26");
    skyGrad.addColorStop(0.45, "#5c4636");
    skyGrad.addColorStop(1, "#261d17");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Central oculus light shaft
    const oculusX = this.width * 0.5;
    const lightGrad = ctx.createRadialGradient(oculusX, 30, 15, oculusX, 180, 420);
    lightGrad.addColorStop(0, "rgba(255, 224, 160, 0.28)");
    lightGrad.addColorStop(0.5, "rgba(218, 174, 108, 0.10)");
    lightGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = lightGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 3. Renaissance dome ribs & frescoed ceiling arches
    ctx.save();
    ctx.strokeStyle = "rgba(212, 175, 110, 0.22)";
    ctx.lineWidth = 4;

    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(oculusX + i * 24, 0);
      ctx.quadraticCurveTo(oculusX + i * 110, this.height * 0.35, oculusX + i * 180, this.height);
      ctx.stroke();
    }

    // Horizontal fresco ring bands
    ctx.strokeStyle = "rgba(184, 146, 74, 0.18)";
    ctx.lineWidth = 2;
    [110, 220, 340].forEach((y) => {
      ctx.beginPath();
      ctx.ellipse(oculusX, y, 420, 38, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // 4. Distant wooden scaffold lattice (background layer)
    ctx.save();
    ctx.strokeStyle = "rgba(40, 28, 20, 0.55)";
    ctx.lineWidth = 6;
    const verticalPosts = [120, 280, 480, 680, 840];
    verticalPosts.forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 70);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    });

    // Cross-bracing
    ctx.lineWidth = 3;
    for (let i = 0; i < verticalPosts.length - 1; i++) {
      const x1 = verticalPosts[i];
      const x2 = verticalPosts[i + 1];
      for (let y = 120; y < this.height - 80; y += 130) {
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y + 110);
        ctx.moveTo(x2, y);
        ctx.lineTo(x1, y + 110);
        ctx.stroke();
      }
    }

    // Hanging plumb-bob / pulley ropes
    ctx.strokeStyle = "rgba(196, 166, 120, 0.25)";
    ctx.lineWidth = 2;
    [200, 760].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx, 310);
      ctx.stroke();
    });
    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class MovingPlatform extends Platform {
  constructor(x, y, width, height, endX, endY, speed = 1.2) {
    super(x, y, width, height, "moving");
    this.startX = x;
    this.startY = y;
    this.endX = endX;
    this.endY = endY;
    this.speed = speed;
    this.time = 0;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.time += dt * this.speed;
    // Smooth sine-eased ping-pong interpolation
    const t = 0.5 - 0.5 * Math.cos(this.time);
    this.x = this.startX + (this.endX - this.startX) * t;
    this.y = this.startY + (this.endY - this.startY) * t;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Pulley-driven Renaissance timber platform
    ctx.fillStyle = "#6e4b2a";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#b8924a";
    ctx.fillRect(this.x, this.y, this.width, 4);

    // Brass pulley wheels at ends
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.arc(this.x + 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.arc(this.x + this.width - 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class Platform {
  constructor(x, y, width, height, type = "scaffold") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.type = type; // "ground" or "scaffold"
  }

  draw(ctx) {
    if (this.type === "ground") {
      // Stone cathedral floor
      ctx.fillStyle = "#4b4036";
      ctx.fillRect(this.x, this.y, this.width, this.height);

      ctx.fillStyle = "#6c5d4e";
      ctx.fillRect(this.x, this.y, this.width, 6);

      // Subtle stone tile joints
      ctx.strokeStyle = "rgba(25, 19, 15, 0.45)";
      ctx.lineWidth = 2;
      for (let tx = this.x; tx < this.x + this.width; tx += 64) {
        ctx.beginPath();
        ctx.moveTo(tx, this.y);
        ctx.lineTo(tx, this.y + this.height);
        ctx.stroke();
      }
    } else {
      // Wooden Renaissance scaffold plank
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(this.x, this.y, this.width, this.height);

      // Top highlight
      ctx.fillStyle = "#9c6d44";
      ctx.fillRect(this.x, this.y, this.width, 4);

      // Bottom shadow
      ctx.fillStyle = "#4a301a";
      ctx.fillRect(this.x, this.y + this.height - 4, this.width, 4);

      // Timber joints
      ctx.fillStyle = "#3a2513";
      ctx.fillRect(this.x + 8, this.y + 4, 4, this.height - 8);
      ctx.fillRect(this.x + this.width - 12, this.y + 4, 4, this.height - 8);
    }
  }
}

class UnstableTile extends Platform {
  constructor(x, y, width, height) {
    super(x, y, width, height, "unstable");
    this.maxCountdown = 2.0;
    this.reset();
  }

  reset() {
    this.state = "intact"; // "intact" | "crumbling" | "gone"
    this.countdown = this.maxCountdown;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  trigger() {
    if (this.state === "intact") {
      this.state = "crumbling";
    }
  }

  isSolid() {
    return this.state !== "gone";
  }

  update(dt, player) {
    if (this.state === "gone") return;

    // Detect if player is standing on this tile
    const playerBottom = player.y + player.height;
    const onTop =
      player.onGround &&
      Math.abs(playerBottom - this.y) <= 2 &&
      player.x + player.width > this.x &&
      player.x < this.x + this.width;

    if (onTop) {
      this.trigger();
    }

    if (this.state === "crumbling") {
      this.countdown -= dt;
      const urgency = 1 - Math.max(0, this.countdown) / this.maxCountdown;
      const amplitude = 1.5 + urgency * 4;
      this.shakeX = (Math.random() - 0.5) * 2 * amplitude;
      this.shakeY = (Math.random() - 0.5) * amplitude;

      if (this.countdown <= 0) {
        this.state = "gone";
        this.shakeX = 0;
        this.shakeY = 0;
      }
    }
  }

  draw(ctx) {
    if (this.state === "gone") return;

    ctx.save();
    const dx = this.x + this.shakeX;
    const dy = this.y + this.shakeY;

    if (this.state === "crumbling") {
      const urgency = 1 - Math.max(0, this.countdown) / this.maxCountdown;
      const pulse = 0.5 + 0.5 * Math.sin(urgency * Math.PI * 12);
      ctx.fillStyle = urgency > 0.6 ? "#b8432e" : "#9c5e34";
      ctx.fillRect(dx, dy, this.width, this.height);

      // Warning glow border
      ctx.strokeStyle = `rgba(255, 160, 60, ${0.4 + pulse * 0.6})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, dy, this.width, this.height);

      // Countdown progress bar
      const ratio = Math.max(0, this.countdown / this.maxCountdown);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(dx + 4, dy + this.height - 5, (this.width - 8) * ratio, 3);
    } else {
      // Intact weathered plaster-wood tile
      ctx.fillStyle = "#8c6d4f";
      ctx.fillRect(dx, dy, this.width, this.height);
      ctx.fillStyle = "#b59472";
      ctx.fillRect(dx, dy, this.width, 4);

      // Subtle crack lines indicating fragility
      ctx.strokeStyle = "rgba(40, 25, 15, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dx + this.width * 0.3, dy + 2);
      ctx.lineTo(dx + this.width * 0.38, dy + 10);
      ctx.moveTo(dx + this.width * 0.7, dy + 3);
      ctx.lineTo(dx + this.width * 0.64, dy + 12);
      ctx.stroke();
    }

    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class MovingPlatform extends Platform {
  constructor(x, y, width, height, endX, endY, speed = 1.2) {
    super(x, y, width, height, "moving");
    this.startX = x;
    this.startY = y;
    this.endX = endX;
    this.endY = endY;
    this.speed = speed;
    this.time = 0;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.time += dt * this.speed;
    // Smooth sine-eased ping-pong interpolation
    const t = 0.5 - 0.5 * Math.cos(this.time);
    this.x = this.startX + (this.endX - this.startX) * t;
    this.y = this.startY + (this.endY - this.startY) * t;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Pulley-driven Renaissance timber platform
    ctx.fillStyle = "#6e4b2a";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#b8924a";
    ctx.fillRect(this.x, this.y, this.width, 4);

    // Brass pulley wheels at ends
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.arc(this.x + 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.arc(this.x + this.width - 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.width = 28;
    this.height = 44;

    this.maxSpeed = 280;
    this.accel = 2200;
    this.friction = 2000;
    this.jumpForce = -540;
    this.gravity = 1400;
    this.maxFallSpeed = 850;

    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facing = 1; // 1 = right, -1 = left
    this.animTime = 0;
    this.state = "idle"; // "idle" | "run" | "jump" | "fall"
    this.squashX = 1;
    this.squashY = 1;
  }

  update(dt, input, platforms, worldWidth, worldHeight) {
    const wasOnGround = this.onGround;

    // Smooth horizontal acceleration & deceleration
    const moveDir = (input.isRight() ? 1 : 0) - (input.isLeft() ? 1 : 0);
    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * this.accel * dt;
      if (Math.abs(this.vx) > this.maxSpeed) {
        this.vx = moveDir * this.maxSpeed;
      }
    } else {
      const decel = this.friction * dt;
      if (Math.abs(this.vx) <= decel) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decel;
      }
    }

    // Jump (Space, W, or ArrowUp)
    if (input.isJump() && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.squashX = 0.85;
      this.squashY = 1.15;
    }

    // Apply gravity with terminal velocity
    this.vy = Math.min(this.vy + this.gravity * dt, this.maxFallSpeed);

    // Move horizontally & resolve collisions
    this.x += this.vx * dt;
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    }
    if (this.x + this.width > worldWidth) {
      this.x = worldWidth - this.width;
      this.vx = 0;
    }

    for (const p of platforms) {
      if (this.intersects(p)) {
        if (this.vx > 0) {
          this.x = p.x - this.width;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.x = p.x + p.width;
          this.vx = 0;
        }
      }
    }

    // Move vertically & resolve collisions
    const prevBottom = this.y + this.height;
    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (this.intersects(p)) {
        if (this.vy > 0 && prevBottom <= p.y + 12) {
          this.y = p.y - this.height;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.height;
          this.vy = 0;
        }
      }
    }

    // Landing squash effect
    if (!wasOnGround && this.onGround) {
      this.squashX = 1.16;
      this.squashY = 0.86;
    }

    // Smoothly recover squash/stretch toward 1.0
    const recover = Math.min(1, dt * 12);
    this.squashX += (1 - this.squashX) * recover;
    this.squashY += (1 - this.squashY) * recover;

    // Update animation state & timer
    this.animTime += dt;
    if (!this.onGround) {
      this.state = this.vy < 0 ? "jump" : "fall";
    } else if (Math.abs(this.vx) > 15) {
      this.state = "run";
    } else {
      this.state = "idle";
    }

    // Respawn if fallen below world
    if (this.y > worldHeight + 80) {
      this.reset();
    }
  }

  intersects(rect) {
    return (
      this.x < rect.x + rect.width &&
      this.x + this.width > rect.x &&
      this.y < rect.y + rect.height &&
      this.y + this.height > rect.y
    );
  }

  draw(ctx) {
    ctx.save();

    // Anchor squash/stretch at the player's feet
    const footX = this.x + this.width / 2;
    const footY = this.y + this.height;
    ctx.translate(footX, footY);
    ctx.scale(this.squashX, this.squashY);
    ctx.translate(-footX, -footY);

    const isRunning = this.state === "run";
    const isAirborne = this.state === "jump" || this.state === "fall";
    const runCycle = isRunning ? Math.sin(this.animTime * 14) : 0;
    const idleBob = this.state === "idle" ? Math.sin(this.animTime * 3) * 1.2 : 0;
    const runBob = isRunning ? Math.abs(Math.cos(this.animTime * 14)) * -2 : 0;
    const bodyY = this.y + idleBob + runBob;

    // Boots (animated stride when running, tucked when jumping)
    ctx.fillStyle = "#2b1d14";
    const leftLegOffset = isAirborne ? -3 : runCycle * 5;
    const rightLegOffset = isAirborne ? 3 : -runCycle * 5;
    const leftLegLift = isAirborne ? -3 : Math.max(0, -runCycle) * 3;
    const rightLegLift = isAirborne ? -1 : Math.max(0, runCycle) * 3;

    ctx.fillRect(this.x + 4 + leftLegOffset, this.y + this.height - 8 - leftLegLift, 8, 8);
    ctx.fillRect(this.x + this.width - 12 + rightLegOffset, this.y + this.height - 8 - rightLegLift, 8, 8);

    // Renaissance tunic
    ctx.fillStyle = "#9e3b33";
    ctx.fillRect(this.x + 3, bodyY + 16, this.width - 6, 20);

    // Leather belt
    ctx.fillStyle = "#3c2818";
    ctx.fillRect(this.x + 3, bodyY + 28, this.width - 6, 4);

    // Head
    ctx.fillStyle = "#e6c29f";
    ctx.fillRect(this.x + 6, bodyY + 4, this.width - 12, 12);

    // Artisan cap
    ctx.fillStyle = "#c79a4b";
    ctx.fillRect(this.x + 4, bodyY, this.width - 8, 6);

    // Eye (indicates facing direction)
    ctx.fillStyle = "#1b1612";
    const eyeX = this.facing === 1 ? this.x + 17 : this.x + 8;
    ctx.fillRect(eyeX, bodyY + 8, 3, 3);

    // Brass theodolite / sighting scope held at side (subtle arm swing)
    ctx.fillStyle = "#d4af37";
    const scopeX = this.facing === 1 ? this.x + this.width - 2 : this.x - 8;
    const scopeSwing = isRunning ? runCycle * 2 : 0;
    ctx.fillRect(scopeX, bodyY + 20 + scopeSwing, 10, 4);

    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class MovingPlatform extends Platform {
  constructor(x, y, width, height, endX, endY, speed = 1.2) {
    super(x, y, width, height, "moving");
    this.startX = x;
    this.startY = y;
    this.endX = endX;
    this.endY = endY;
    this.speed = speed;
    this.time = 0;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.time += dt * this.speed;
    // Smooth sine-eased ping-pong interpolation
    const t = 0.5 - 0.5 * Math.cos(this.time);
    this.x = this.startX + (this.endX - this.startX) * t;
    this.y = this.startY + (this.endY - this.startY) * t;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Pulley-driven Renaissance timber platform
    ctx.fillStyle = "#6e4b2a";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#b8924a";
    ctx.fillRect(this.x, this.y, this.width, 4);

    // Brass pulley wheels at ends
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.arc(this.x + 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.arc(this.x + this.width - 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class Theodolite {
  constructor(x, y, nodeIndex = 1, unlocked = true) {
    this.x = x;
    this.y = y;
    this.pivotY = y - 34;
    this.nodeIndex = nodeIndex;
    this.unlocked = unlocked;
    this.aligned = false;
    this.angle = -Math.PI / 5; // Default upward-right sight angle
    this.minAngle = -Math.PI + 0.12;
    this.maxAngle = 0.22;
    this.rotateSpeed = 1.6;
    this.active = unlocked;
    this.targetPlatform = null;
    this.hitPoint = null;
    this.pulseTime = 0;
    this.activationEffect = 0; // Expanding ring timer when aligned
  }

  aimAt(targetX, targetY) {
    const dx = targetX - this.x;
    const dy = targetY - this.pivotY;
    let angle = Math.atan2(dy, dx);
    // Allow aiming slightly downward/horizontally across the chasm as well as upward
    if (angle > 0.25) {
      angle = dx >= 0 ? this.maxAngle : this.minAngle;
    }
    this.angle = Math.max(this.minAngle, Math.min(this.maxAngle, angle));
  }

  toggle() {
    this.active = !this.active;
  }

  update(dt, input, platforms, worldWidth, worldHeight, isControlled = true) {
    this.pulseTime += dt;
    if (this.activationEffect > 0) {
      this.activationEffect = Math.max(0, this.activationEffect - dt * 1.8);
    }

    if (isControlled && this.unlocked) {
      if (input.isAimUp()) {
        this.angle = Math.max(this.minAngle, this.angle - this.rotateSpeed * dt);
      }
      if (input.isAimDown()) {
        this.angle = Math.min(this.maxAngle, this.angle + this.rotateSpeed * dt);
      }
    }

    if (!this.active || !this.unlocked) {
      this.targetPlatform = null;
      this.hitPoint = null;
      return;
    }

    // Raycast from lens tip to find targeted platform or world boundary
    const lensDist = 18;
    const startX = this.x + Math.cos(this.angle) * lensDist;
    const startY = this.pivotY + Math.sin(this.angle) * lensDist;
    const dirX = Math.cos(this.angle);
    const dirY = Math.sin(this.angle);

    let closestT = 1400;
    let hitPlatform = null;

    for (const p of platforms) {
      const t = this.rayIntersectRect(startX, startY, dirX, dirY, p);
      if (t !== null && t < closestT) {
        closestT = t;
        hitPlatform = p;
      }
    }

    // Clamp to canvas bounds if no platform hit
    if (!hitPlatform) {
      const boundT = this.rayToBounds(startX, startY, dirX, dirY, worldWidth, worldHeight);
      if (boundT < closestT) closestT = boundT;
    }

    this.targetPlatform = hitPlatform;
    this.hitPoint = {
      x: startX + dirX * closestT,
      y: startY + dirY * closestT,
    };
  }

  rayIntersectRect(ox, oy, dx, dy, rect) {
    const invX = dx !== 0 ? 1 / dx : 1e9;
    const invY = dy !== 0 ? 1 / dy : 1e9;

    const t1 = (rect.x - ox) * invX;
    const t2 = (rect.x + rect.width - ox) * invX;
    const t3 = (rect.y - oy) * invY;
    const t4 = (rect.y + rect.height - oy) * invY;

    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

    if (tmax < 0 || tmin > tmax) return null;
    return tmin >= 0 ? tmin : tmax;
  }

  rayToBounds(ox, oy, dx, dy, w, h) {
    let t = 1400;
    if (dx > 0) t = Math.min(t, (w - ox) / dx);
    if (dx < 0) t = Math.min(t, (0 - ox) / dx);
    if (dy > 0) t = Math.min(t, (h - oy) / dy);
    if (dy < 0) t = Math.min(t, (0 - oy) / dy);
    return Math.max(0, t);
  }

  draw(ctx) {
    ctx.save();

    // Highlight targeted platform
    if (this.active && this.targetPlatform) {
      const p = this.targetPlatform;
      const glowAlpha = 0.35 + Math.sin(this.pulseTime * 5) * 0.15;
      ctx.strokeStyle = `rgba(110, 235, 200, ${glowAlpha})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x - 1, p.y - 1, p.width + 2, p.height + 2);
    }

    // Wooden tripod legs
    ctx.strokeStyle = "#5c3b20";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.x, this.pivotY + 6);
    ctx.lineTo(this.x - 14, this.y);
    ctx.moveTo(this.x, this.pivotY + 6);
    ctx.lineTo(this.x + 14, this.y);
    ctx.moveTo(this.x, this.pivotY + 6);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();

    // Plaster-mosaic base plate
    ctx.fillStyle = this.aligned ? "#4fffe0" : "#d9cbb5";
    ctx.fillRect(this.x - 10, this.pivotY + 2, 20, 6);
    ctx.fillStyle = "#b8924a";
    ctx.fillRect(this.x - 8, this.pivotY + 3, 16, 2);

    // Node index badge
    ctx.fillStyle = this.unlocked ? "#f2e8d5" : "#7a6f62";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`N${this.nodeIndex}`, this.x, this.pivotY - 14);

    // Expanding activation ring effect
    if (this.activationEffect > 0) {
      const radius = (1 - this.activationEffect) * 42 + 10;
      ctx.strokeStyle = `rgba(79, 255, 224, ${this.activationEffect})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.pivotY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing laser aiming line
    if (this.active && this.hitPoint) {
      const lensDist = 18;
      const startX = this.x + Math.cos(this.angle) * lensDist;
      const startY = this.pivotY + Math.sin(this.angle) * lensDist;

      // Outer glow
      ctx.save();
      ctx.shadowColor = "#4fffe0";
      ctx.shadowBlur = 14;
      ctx.strokeStyle = "rgba(79, 255, 224, 0.45)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(this.hitPoint.x, this.hitPoint.y);
      ctx.stroke();

      // Bright core beam
      ctx.strokeStyle = "#d8fff8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(this.hitPoint.x, this.hitPoint.y);
      ctx.stroke();

      // Target reticle at hit point
      const r = 5 + Math.sin(this.pulseTime * 6) * 1.5;
      ctx.fillStyle = "#4fffe0";
      ctx.beginPath();
      ctx.arc(this.hitPoint.x, this.hitPoint.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rotating brass optical tube
    ctx.translate(this.x, this.pivotY);
    ctx.rotate(this.angle);

    ctx.fillStyle = "#c79a4b";
    ctx.fillRect(-10, -5, 26, 10);
    ctx.fillStyle = "#e8c878";
    ctx.fillRect(-6, -3, 18, 3);

    // Glass lens
    ctx.fillStyle = this.active ? "#7fffe8" : "#4a5d5a";
    ctx.fillRect(15, -4, 4, 8);

    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class MovingPlatform extends Platform {
  constructor(x, y, width, height, endX, endY, speed = 1.2) {
    super(x, y, width, height, "moving");
    this.startX = x;
    this.startY = y;
    this.endX = endX;
    this.endY = endY;
    this.speed = speed;
    this.time = 0;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.time += dt * this.speed;
    // Smooth sine-eased ping-pong interpolation
    const t = 0.5 - 0.5 * Math.cos(this.time);
    this.x = this.startX + (this.endX - this.startX) * t;
    this.y = this.startY + (this.endY - this.startY) * t;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Pulley-driven Renaissance timber platform
    ctx.fillStyle = "#6e4b2a";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#b8924a";
    ctx.fillRect(this.x, this.y, this.width, 4);

    // Brass pulley wheels at ends
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.arc(this.x + 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.arc(this.x + this.width - 8, this.y + this.height / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class RotatingPlatform extends Platform {
  constructor(pivotX, pivotY, orbitRadius, width, height, angularSpeed = 1.1, initialAngle = 0) {
    const startX = pivotX + Math.cos(initialAngle) * orbitRadius - width / 2;
    const startY = pivotY + Math.sin(initialAngle) * orbitRadius - height / 2;
    super(startX, startY, width, height, "rotating");
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.orbitRadius = orbitRadius;
    this.angularSpeed = angularSpeed;
    this.angle = initialAngle;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;
    this.angle += this.angularSpeed * dt;
    this.x = this.pivotX + Math.cos(this.angle) * this.orbitRadius - this.width / 2;
    this.y = this.pivotY + Math.sin(this.angle) * this.orbitRadius - this.height / 2;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  draw(ctx) {
    ctx.save();
    // Architectural astrolabe spoke & central hub
    ctx.strokeStyle = "rgba(184, 146, 74, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2);
    ctx.stroke();

    ctx.fillStyle = "#b8924a";
    ctx.beginPath();
    ctx.arc(this.pivotX, this.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Rotating stone-and-brass platform
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(this.x, this.y, this.width, 4);
    ctx.restore();
  }
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;

    this.input = new InputHandler();
    this.background = new BackgroundRenderer(this.width, this.height);
    this.currentLevel = 1;
    this.unlockedLevel = 1;
    this.loadLevel(1);

    this.lastTime = 0;
    this.loop = this.loop.bind(this);
    this.bindTheodoliteControls();
  }

  loadLevel(levelNum) {
    this.currentLevel = levelNum;
    this.levelComplete = false;
    this.failed = false;
    this.failReason = "Fell into the Chasm!";
    this.bridgeSolid = false;
    this.unstableTiles = [];
    this.movingPlatforms = [];
    this.rotatingPlatforms = [];
    this.theodolites = [];
    this.anchors = [];
    this.mirrors = [];
    this.successTimer = 0;
    this.successParticles = [];
    this.plasterProgress = 0;
    this.plasterDuration = 35; // Seconds before lime plaster dries in Level 3

    if (levelNum === 1) {
      this.player = new Player(60, this.height - 110);
      this.theodolites = [new Theodolite(295, this.height - 48, 1, true)];
      this.anchors = [{ x: 632, y: this.height - 82, radius: 14, active: false }];
      this.basePlatforms = [
        new Platform(0, this.height - 48, 340, 48, "ground"),
        new Platform(620, this.height - 48, 340, 48, "ground"),
        new Platform(110, 395, 150, 18, "scaffold"),
        new Platform(220, 310, 140, 18, "scaffold"),
      ];
      this.laserBridge = new Platform(340, this.height - 48, 280, 14, "bridge");
      this.goal = { x: 845, y: this.height - 104, width: 42, height: 56 };
    } else if (levelNum === 2) {
      // Level 2: Multi-height scaffolds, unstable tiles, and 2 ordered Theodolite nodes
      this.player = new Player(45, this.height - 110);
      this.theodolites = [
        new Theodolite(400, 390, 1, true),
        new Theodolite(715, 285, 2, false),
      ];
      this.anchors = [
        { x: 668, y: 252, radius: 13, active: false },
        { x: 874, y: 252, radius: 14, active: false },
      ];
      this.basePlatforms = [
        new Platform(0, this.height - 48, 140, 48, "ground"),
        new Platform(345, 390, 110, 18, "scaffold"),
        new Platform(655, 285, 120, 18, "scaffold"),
        new Platform(860, 285, 100, 18, "scaffold"),
      ];
      this.unstableTiles = [
        new UnstableTile(195, 445, 90, 16),
        new UnstableTile(505, 335, 95, 16),
        new UnstableTile(490, 460, 95, 16),
        new UnstableTile(630, 415, 95, 16),
      ];
      this.laserBridge = new Platform(775, 285, 85, 14, "bridge");
      this.goal = { x: 895, y: 229, width: 42, height: 56 };
    } else if (levelNum === 3) {
      // Level 3: Final Architectural Challenge — 3 ordered nodes, mirrors, moving platforms, crumbling tiles, faster plaster
      this.plasterDuration = 26;
      this.player = new Player(40, this.height - 110);
      this.theodolites = [
        new Theodolite(235, 420, 1, true),
        new Theodolite(495, 320, 2, false),
        new Theodolite(700, 240, 3, false),
      ];
      this.anchors = [
        { x: 465, y: 286, radius: 13, active: false },
        { x: 665, y: 206, radius: 13, active: false },
        { x: 865, y: 176, radius: 14, active: false },
      ];
      this.mirrors = [
        { x: 345, y: 195, radius: 15, active: false },
        { x: 585, y: 135, radius: 15, active: false },
        { x: 785, y: 105, radius: 15, active: false },
      ];
      this.basePlatforms = [
        new Platform(0, this.height - 48, 125, 48, "ground"),
        new Platform(190, 420, 95, 18, "scaffold"),
        new Platform(450, 320, 95, 18, "scaffold"),
        new Platform(650, 240, 95, 18, "scaffold"),
        new Platform(850, 210, 110, 18, "scaffold"),
      ];
      this.unstableTiles = [
        new UnstableTile(335, 370, 80, 16),
        new UnstableTile(565, 280, 70, 16),
      ];
      this.movingPlatforms = [
        new MovingPlatform(115, 455, 70, 16, 165, 455, 1.5),
        new MovingPlatform(415, 365, 70, 16, 415, 315, 1.4),
      ];
      this.laserBridge = new Platform(745, 210, 105, 14, "bridge");
      this.goal = { x: 895, y: 154, width: 42, height: 56 };
    } else {
      // Level 4: Grand Renaissance Dome Sanctuary (new environment + complex layout)
      this.player = new Player(40, this.height - 110);
      this.theodolites = [
        new Theodolite(260, 410, 1, true),
        new Theodolite(600, 275, 2, false),
      ];
      this.anchors = [
        { x: 565, y: 241, radius: 13, active: false },
        { x: 865, y: 171, radius: 14, active: false },
      ];
      this.mirrors = [
        { x: 400, y: 175, radius: 15, active: false },
        { x: 735, y: 105, radius: 15, active: false },
      ];
      this.basePlatforms = [
        new Platform(0, this.height - 48, 130, 48, "ground"),
        new Platform(215, 410, 95, 18, "scaffold"),
        new Platform(550, 275, 105, 18, "scaffold"),
        new Platform(845, 205, 115, 18, "ground"),
      ];
      this.unstableTiles = [
        new UnstableTile(360, 355, 85, 16),
        new UnstableTile(465, 315, 75, 16),
      ];
      this.movingPlatforms = [
        new MovingPlatform(135, 450, 75, 16, 185, 450, 1.4),
        new MovingPlatform(670, 250, 70, 16, 670, 210, 1.3),
      ];
      this.rotatingPlatforms = [
        new RotatingPlatform(435, 330, 68, 82, 16, 1.05, 0),
        new RotatingPlatform(435, 330, 68, 82, 16, 1.05, Math.PI),
      ];
      this.laserBridge = new Platform(745, 205, 100, 14, "bridge");
      this.goal = { x: 890, y: 149, width: 42, height: 56 };
    }
  }

  getActiveControlledNode() {
    // Control the first unlocked & unaligned node, or the last unlocked node
    for (const node of this.theodolites) {
      if (node.unlocked && !node.aligned) return node;
    }
    const unlocked = this.theodolites.filter((n) => n.unlocked);
    return unlocked.length > 0 ? unlocked[unlocked.length - 1] : null;
  }

  bindTheodoliteControls() {
    const getCanvasCoords = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * this.width,
        y: ((e.clientY - rect.top) / rect.height) * this.height,
      };
    };

    this.canvas.addEventListener("mousemove", (e) => {
      const node = this.getActiveControlledNode();
      if (!node) return;
      const pos = getCanvasCoords(e);
      node.aimAt(pos.x, pos.y);
    });

    this.canvas.addEventListener("click", (e) => {
      const node = this.getActiveControlledNode();
      if (!node) return;
      const pos = getCanvasCoords(e);
      node.aimAt(pos.x, pos.y);
      node.toggle();
    });

    window.addEventListener("keydown", (e) => {
      if (e.code === "KeyF") {
        const node = this.getActiveControlledNode();
        if (node) node.toggle();
      }
      if (e.code === "Enter" && this.levelComplete && this.currentLevel < this.unlockedLevel) {
        this.loadLevel(this.currentLevel + 1);
      }
    });
  }

  start() {
    requestAnimationFrame(this.loop);
  }

  update(dt) {
    if (this.input.isReset()) {
      this.loadLevel(this.currentLevel);
      return;
    }

    if (this.levelComplete) {
      this.successTimer += dt;
      for (const p of this.successParticles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      }
      this.successParticles = this.successParticles.filter((p) => p.life > 0);
      return;
    }

    if (this.failed) return;

    // Update moving & rotating platforms and carry player if standing on one
    for (const mp of [...this.movingPlatforms, ...this.rotatingPlatforms]) {
      const wasStanding =
        this.player.onGround &&
        Math.abs(this.player.y + this.player.height - mp.y) <= 4 &&
        this.player.x + this.player.width > mp.x &&
        this.player.x < mp.x + mp.width;

      mp.update(dt);

      if (wasStanding) {
        this.player.x += mp.dx;
        this.player.y += mp.dy;
      }
    }

    const solidUnstable = this.unstableTiles.filter((t) => t.isSolid());
    const activePlatforms = [
      ...this.basePlatforms,
      ...this.movingPlatforms,
      ...this.rotatingPlatforms,
      ...solidUnstable,
      ...(this.bridgeSolid && this.laserBridge ? [this.laserBridge] : []),
    ];

    this.player.update(dt, this.input, activePlatforms, this.width, this.height);

    // Trigger failure state if player falls into the chasm
    if (this.player.y + this.player.height > this.height + 20) {
      this.failReason = "Fell into the Chasm!";
      this.failed = true;
      return;
    }

    // Active drying lime plaster system in Level 3
    if (this.currentLevel === 3) {
      this.plasterProgress = Math.min(1, this.plasterProgress + dt / this.plasterDuration);
      if (this.plasterProgress >= 1) {
        this.failReason = "The Lime Plaster Dried!";
        this.failed = true;
        return;
      }
    }

    for (const tile of this.unstableTiles) {
      tile.update(dt, this.player);
    }

    const controlledNode = this.getActiveControlledNode();
    for (let i = 0; i < this.theodolites.length; i++) {
      const node = this.theodolites[i];
      const anchor = this.anchors[i];
      const mirror = this.mirrors[i] || null;
      node.update(dt, this.input, this.basePlatforms, this.width, this.height, node === controlledNode);

      const prevAligned = node.aligned;
      node.aligned = false;

      if (node.unlocked && node.active && node.hitPoint && anchor) {
        if (mirror) {
          // Angled laser path: Node -> Mirror -> Anchor
          const dxM = mirror.x - node.x;
          const dyM = mirror.y - node.pivotY;
          const targetAngle = Math.atan2(dyM, dxM);
          if (Math.abs(node.angle - targetAngle) < 0.085) {
            node.hitPoint = { x: mirror.x, y: mirror.y };
            mirror.active = true;
            node.aligned = true;
            if (!prevAligned) node.activationEffect = 1.0;
          } else {
            mirror.active = false;
          }
        } else {
          // Direct laser path: Node -> Anchor
          const dx = anchor.x - node.x;
          const dy = anchor.y - node.pivotY;
          const targetAngle = Math.atan2(dy, dx);
          if (Math.abs(node.angle - targetAngle) < 0.085) {
            node.aligned = true;
            if (!prevAligned) node.activationEffect = 1.0;
          }
        }
      } else if (mirror) {
        mirror.active = false;
      }

      if (anchor) anchor.active = node.aligned;

      // Unlock next node in sequence when this node is aligned
      if (node.aligned && i + 1 < this.theodolites.length) {
        if (!this.theodolites[i + 1].unlocked) {
          this.theodolites[i + 1].unlocked = true;
          this.theodolites[i + 1].active = true;
          this.theodolites[i + 1].activationEffect = 1.0;
        }
      }
    }

    // Bridge solidifies only when all nodes are aligned in order
    this.bridgeSolid = this.theodolites.length > 0 && this.theodolites.every((n) => n.aligned);

    // Check level completion & trigger success animation + unlock next level
    if (!this.levelComplete && this.player.intersects(this.goal)) {
      this.levelComplete = true;
      this.unlockedLevel = Math.max(this.unlockedLevel, Math.min(4, this.currentLevel + 1));
      const cx = this.goal.x + this.goal.width / 2;
      const cy = this.goal.y + 12;
      for (let i = 0; i < 28; i++) {
        const angle = (Math.PI * 2 * i) / 28;
        const speed = 70 + Math.random() * 110;
        this.successParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          life: 1.1 + Math.random() * 0.5,
          color: i % 2 === 0 ? "#4fffe0" : "#ffd166",
        });
      }
    }
  }

  render() {
    this.background.draw(this.ctx);

    if (this.currentLevel === 4) {
      this.drawLevel4Environment(this.ctx);
    }

    for (const platform of this.basePlatforms) {
      platform.draw(this.ctx);
    }

    for (const mp of this.movingPlatforms) {
      mp.draw(this.ctx);
    }

    for (const rp of this.rotatingPlatforms) {
      rp.draw(this.ctx);
    }

    for (const tile of this.unstableTiles) {
      tile.draw(this.ctx);
    }

    if (this.laserBridge) this.drawLaserBridge(this.ctx);
    this.drawConnections(this.ctx);
    this.drawMirrors(this.ctx);
    for (const anchor of this.anchors) {
      this.drawAnchor(this.ctx, anchor);
    }
    this.drawGoal(this.ctx);

    for (const node of this.theodolites) {
      node.draw(this.ctx);
    }
    this.player.draw(this.ctx);

    if (this.currentLevel === 3) {
      this.drawPlasterSpread(this.ctx);
    }

    // Success particles
    for (const p of this.successParticles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    this.drawHUD(this.ctx);
  }

  drawLevel4Environment(ctx) {
    ctx.save();

    // Large marble Corinthian columns
    const colXs = [150, 480, 810];
    for (const cx of colXs) {
      ctx.fillStyle = "rgba(218, 204, 180, 0.16)";
      ctx.fillRect(cx - 18, 90, 36, this.height - 90);
      ctx.fillStyle = "rgba(184, 146, 74, 0.25)";
      ctx.fillRect(cx - 24, 82, 48, 10);
    }

    // Decorative arched fresco paintings (lapis lazuli & terracotta)
    const murals = [
      { x: 315, y: 150, w: 120, h: 150, color: "rgba(44, 82, 130, 0.28)" },
      { x: 645, y: 130, w: 120, h: 150, color: "rgba(158, 59, 51, 0.26)" },
    ];
    for (const m of murals) {
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x + m.w / 2, m.y + 45, m.w / 2, Math.PI, 0);
      ctx.lineTo(m.x + m.w, m.y + m.h);
      ctx.lineTo(m.x, m.y + m.h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(212, 175, 110, 0.35)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Golden sunburst motif inside fresco
      ctx.fillStyle = "rgba(232, 200, 120, 0.35)";
      ctx.beginPath();
      ctx.arc(m.x + m.w / 2, m.y + 55, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawPlasterSpread(ctx) {
    if (this.plasterProgress <= 0) return;
    ctx.save();
    const spreadWidth = this.width * this.plasterProgress;

    // Spreading lime plaster wash across the stage
    const grad = ctx.createLinearGradient(0, 0, spreadWidth, 0);
    grad.addColorStop(0, "rgba(242, 232, 213, 0.24)");
    grad.addColorStop(0.85, "rgba(232, 218, 192, 0.16)");
    grad.addColorStop(1, "rgba(255, 248, 230, 0.35)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, spreadWidth, this.height);

    // Wet plaster leading edge
    ctx.strokeStyle = "rgba(255, 248, 225, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(spreadWidth, 0);
    ctx.lineTo(spreadWidth, this.height);
    ctx.stroke();
    ctx.restore();
  }

  drawConnections(ctx) {
    if (this.theodolites.length < 2) return;
    ctx.save();
    for (let i = 0; i < this.theodolites.length - 1; i++) {
      const a = this.anchors[i];
      const nextNode = this.theodolites[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(nextNode.x, nextNode.pivotY);
      if (a.active) {
        ctx.strokeStyle = "rgba(79, 255, 224, 0.75)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = "rgba(184, 146, 74, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMirrors(ctx) {
    for (let i = 0; i < this.mirrors.length; i++) {
      const m = this.mirrors[i];
      const anchor = this.anchors[i];
      ctx.save();

      // Reflected laser beam from mirror to anchor when active
      if (m.active && anchor) {
        ctx.save();
        ctx.shadowColor = "#4fffe0";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "rgba(79, 255, 224, 0.55)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(anchor.x, anchor.y);
        ctx.stroke();

        ctx.strokeStyle = "#d8fff8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(anchor.x, anchor.y);
        ctx.stroke();
        ctx.restore();
      }

      // Angled brass-mosaic reflection mirror
      ctx.translate(m.x, m.y);
      ctx.rotate(-Math.PI / 6);
      ctx.fillStyle = m.active ? "#7fffe8" : "#9bb8b3";
      ctx.fillRect(-16, -4, 32, 8);
      ctx.strokeStyle = m.active ? "#4fffe0" : "#b8924a";
      ctx.lineWidth = 2;
      ctx.strokeRect(-16, -4, 32, 8);
      ctx.restore();
    }
  }

  drawAnchor(ctx, anchor) {
    ctx.save();
    // Stone pedestal
    ctx.fillStyle = "#5c4f42";
    ctx.fillRect(anchor.x - 10, anchor.y + 10, 20, 24);

    // Mosaic receiving ring
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y, anchor.radius, 0, Math.PI * 2);
    ctx.fillStyle = anchor.active ? "#4fffe0" : "#3a3028";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = anchor.active ? "#d8fff8" : "#b8924a";
    ctx.stroke();
    ctx.restore();
  }

  drawLaserBridge(ctx) {
    const b = this.laserBridge;
    ctx.save();
    if (this.bridgeSolid) {
      ctx.shadowColor = "#4fffe0";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "rgba(79, 255, 224, 0.75)";
      ctx.fillRect(b.x, b.y, b.width, b.height);

      ctx.fillStyle = "#e6fffb";
      ctx.fillRect(b.x, b.y + 2, b.width, 4);
    } else {
      // Faint dotted guide showing where the viaduct will form
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = "rgba(79, 255, 224, 0.25)";
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.width, b.height);
    }
    ctx.restore();
  }

  drawGoal(ctx) {
    const g = this.goal;
    ctx.save();
    // Fresco Altar
    ctx.fillStyle = "#d9cbb5";
    ctx.fillRect(g.x, g.y + 16, g.width, g.height - 16);
    ctx.fillStyle = "#b8924a";
    ctx.fillRect(g.x - 4, g.y + 12, g.width + 8, 6);

    // Glowing fresco tablet
    ctx.fillStyle = this.levelComplete ? "#4fffe0" : "#e8c878";
    ctx.fillRect(g.x + 10, g.y, g.width - 20, 14);
    ctx.restore();
  }

  drawHUD(ctx) {
    ctx.save();

    // Objective indicator (top-left)
    const alignedCount = this.theodolites.filter((n) => n.aligned).length;
    const totalNodes = this.theodolites.length;
    let objectiveText;
    if (this.levelComplete) {
      objectiveText = `Level ${this.currentLevel} Complete!`;
    } else if (this.bridgeSolid) {
      objectiveText = `L${this.currentLevel}: Cross the Laser Viaduct to the Fresco Altar`;
    } else {
      objectiveText = `L${this.currentLevel}: Align Theodolite Nodes (${alignedCount}/${totalNodes})`;
    }

    ctx.fillStyle = "rgba(27, 22, 18, 0.82)";
    ctx.fillRect(14, 14, 430, 32);
    ctx.strokeStyle = this.bridgeSolid || this.levelComplete ? "#4fffe0" : "#b8924a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, 430, 32);

    ctx.fillStyle = "#f2e8d5";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText(objectiveText, 24, 34);

    // Tutorial message (top-right)
    const tutorialText =
      this.currentLevel === 1
        ? this.bridgeSolid
          ? "Viaduct solidified! Walk or jump across the chasm."
          : "Tip: Aim with Mouse or Q/E toward the right-side anchor."
        : "Warning: Cracked tiles crumble 2s after you step on them!";
    ctx.fillStyle = "rgba(27, 22, 18, 0.78)";
    ctx.fillRect(this.width - 374, 14, 360, 32);
    ctx.fillStyle = "#b9aa92";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(tutorialText, this.width - 362, 34);

    // Countdown HUD for crumbling tiles
    const crumbling = this.unstableTiles.filter((t) => t.state === "crumbling");
    if (crumbling.length > 0 && !this.levelComplete && !this.failed) {
      const minTime = Math.min(...crumbling.map((t) => Math.max(0, t.countdown)));
      ctx.fillStyle = "rgba(90, 24, 18, 0.88)";
      ctx.fillRect(14, 54, 210, 26);
      ctx.strokeStyle = "#ff7b54";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(14, 54, 210, 26);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(`Tile Crumbling: ${minTime.toFixed(1)}s`, 24, 71);
    }

    // Level 3: Lime Plaster Drying Meter
    if (this.currentLevel === 3 && !this.levelComplete && !this.failed) {
      const pct = Math.round(this.plasterProgress * 100);
      ctx.fillStyle = "rgba(27, 22, 18, 0.85)";
      ctx.fillRect(this.width - 234, 54, 220, 28);
      ctx.strokeStyle = pct > 75 ? "#ff7b54" : "#e8dcc4";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.width - 234, 54, 220, 28);

      ctx.fillStyle = "#f2e8d5";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText(`Lime Plaster: ${pct}%`, this.width - 224, 68);

      ctx.fillStyle = "#3a3028";
      ctx.fillRect(this.width - 224, 72, 200, 5);
      ctx.fillStyle = pct > 75 ? "#ff7b54" : "#e8dcc4";
      ctx.fillRect(this.width - 224, 72, 200 * this.plasterProgress, 5);
    }

    // Failure state overlay
    if (this.failed) {
      ctx.fillStyle = "rgba(28, 10, 10, 0.76)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.fillStyle = "#ff7b54";
      ctx.font = "bold 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(this.failReason, this.width / 2, this.height / 2 - 12);

      ctx.fillStyle = "#f2e8d5";
      ctx.font = "15px system-ui, sans-serif";
      ctx.fillText(`Press R to retry Level ${this.currentLevel}`, this.width / 2, this.height / 2 + 24);
    }

    // Level complete overlay
    if (this.levelComplete) {
      ctx.fillStyle = "rgba(18, 14, 11, 0.72)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.fillStyle = "#b8924a";
      ctx.font = "bold 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(`Level ${this.currentLevel} Complete!`, this.width / 2, this.height / 2 - 16);

      ctx.fillStyle = "#f2e8d5";
      ctx.font = "16px Georgia, serif";
      const subMsg =
        this.currentLevel === 1
          ? "You aligned the Laser Viaduct and reached the Fresco Altar."
          : this.currentLevel === 2
            ? "Level 3 Unlocked! You mastered the crumbling scaffolds & nodes."
            : this.currentLevel === 3
              ? "Level 4 Unlocked! You conquered the Grand Architectural Challenge!"
              : "You completed the Grand Dome Sanctuary!";
      ctx.fillText(subMsg, this.width / 2, this.height / 2 + 18);

      ctx.fillStyle = "#b9aa92";
      ctx.font = "14px system-ui, sans-serif";
      const promptMsg =
        this.currentLevel < this.unlockedLevel
          ? `Press Enter for Level ${this.currentLevel + 1}  •  Press R to replay`
          : `Press R to replay Level ${this.currentLevel}`;
      ctx.fillText(promptMsg, this.width / 2, this.height / 2 + 52);
    }

    ctx.restore();
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    requestAnimationFrame(this.loop);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("gameCanvas");
  const game = new Game(canvas);
  game.start();
});
