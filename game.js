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

class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.width = 28;
    this.height = 44;

    this.moveSpeed = 270;
    this.jumpForce = -520;
    this.gravity = 1350;

    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facing = 1; // 1 = right, -1 = left
  }

  update(dt, input, platforms, worldWidth, worldHeight) {
    // Horizontal movement
    if (input.isLeft()) {
      this.vx = -this.moveSpeed;
      this.facing = -1;
    } else if (input.isRight()) {
      this.vx = this.moveSpeed;
      this.facing = 1;
    } else {
      this.vx = 0;
    }

    // Jump
    if (input.isJump() && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
    }

    // Apply gravity
    this.vy += this.gravity * dt;

    // Move horizontally & clamp to world bounds
    this.x += this.vx * dt;
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > worldWidth) this.x = worldWidth - this.width;

    // Horizontal platform collision
    for (const p of platforms) {
      if (this.intersects(p)) {
        if (this.vx > 0) {
          this.x = p.x - this.width;
        } else if (this.vx < 0) {
          this.x = p.x + p.width;
        }
      }
    }

    // Move vertically
    this.y += this.vy * dt;
    this.onGround = false;

    // Vertical platform collision
    for (const p of platforms) {
      if (this.intersects(p)) {
        if (this.vy > 0) {
          this.y = p.y - this.height;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.height;
          this.vy = 0;
        }
      }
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

    // Boots
    ctx.fillStyle = "#2b1d14";
    ctx.fillRect(this.x + 4, this.y + this.height - 8, 8, 8);
    ctx.fillRect(this.x + this.width - 12, this.y + this.height - 8, 8, 8);

    // Renaissance tunic
    ctx.fillStyle = "#9e3b33";
    ctx.fillRect(this.x + 3, this.y + 16, this.width - 6, 20);

    // Leather belt
    ctx.fillStyle = "#3c2818";
    ctx.fillRect(this.x + 3, this.y + 28, this.width - 6, 4);

    // Head
    ctx.fillStyle = "#e6c29f";
    ctx.fillRect(this.x + 6, this.y + 4, this.width - 12, 12);

    // Artisan cap
    ctx.fillStyle = "#c79a4b";
    ctx.fillRect(this.x + 4, this.y, this.width - 8, 6);

    // Eye (indicates facing direction)
    ctx.fillStyle = "#1b1612";
    const eyeX = this.facing === 1 ? this.x + 17 : this.x + 8;
    ctx.fillRect(eyeX, this.y + 8, 3, 3);

    // Brass theodolite / sighting scope held at side
    ctx.fillStyle = "#d4af37";
    const scopeX = this.facing === 1 ? this.x + this.width - 2 : this.x - 8;
    ctx.fillRect(scopeX, this.y + 20, 10, 4);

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
    this.player = new Player(80, this.height - 110);

    this.platforms = [
      // Ground floor
      new Platform(0, this.height - 48, this.width, 48, "ground"),
      // Elevated wooden scaffold platforms
      new Platform(170, 405, 160, 18, "scaffold"),
      new Platform(390, 335, 170, 18, "scaffold"),
      new Platform(620, 270, 160, 18, "scaffold"),
      new Platform(350, 200, 190, 18, "scaffold"),
      new Platform(120, 145, 150, 18, "scaffold"),
    ];

    this.lastTime = 0;
    this.loop = this.loop.bind(this);
  }

  start() {
    requestAnimationFrame(this.loop);
  }

  update(dt) {
    if (this.input.isReset()) {
      this.player.reset();
    }
    this.player.update(dt, this.input, this.platforms, this.width, this.height);
  }

  render() {
    this.background.draw(this.ctx);

    for (const platform of this.platforms) {
      platform.draw(this.ctx);
    }

    this.player.draw(this.ctx);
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
