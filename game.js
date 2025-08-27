const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let skater = { x: 100, y: 0, vx: 0, vy: 0, onGround: false };
let gravity = 0.6;
let groundBase = canvas.height - 200;

// Stars
let stars = [];
for (let i = 0; i < 100; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height / 2,
    radius: Math.random() * 2,
    alpha: Math.random(),
    speed: 0.05 + Math.random() * 0.1
  });
}

// Hills & ramps
function groundHeight(x) {
  return groundBase + Math.sin(x * 0.002) * 80 + Math.cos(x * 0.005) * 40;
}

// Obstacles
let cones = [];
for (let i = 500; i < 5000; i += 1000) {
  cones.push({ type: "cone", x: i, y: groundHeight(i) - 20, w: 20, h: 20 });
}

let box = null;
function spawnBox(x) {
  let speed = 2 + Math.random() * 2;
  box = { type: "box", x, y: groundHeight(x) - 50, w: 50, h: 50, vx: -speed };
}
spawnBox(800);

// Keyboard
let keys = {};
document.addEventListener("keydown", e => keys[e.code] = true);
document.addEventListener("keyup", e => keys[e.code] = false);

// Camera
let camX = 0;
let shake = 0;

function update() {
  // Controls
  if (keys["ArrowRight"]) skater.vx += 0.2;
  if (keys["ArrowLeft"]) skater.vx -= 0.2;
  if (keys["Space"] && skater.onGround) {
    skater.vy = -12;
    skater.onGround = false;
  }

  // Physics
  skater.vx *= 0.98;
  skater.x += skater.vx;
  skater.y += skater.vy;
  skater.vy += gravity;

  // Ground collision
  let groundY = groundHeight(skater.x);
  if (skater.y > groundY) {
    skater.y = groundY;
    skater.vy = 0;
    skater.onGround = true;
  }

  // Camera follow
  camX = skater.x - canvas.width / 3;
  if (shake > 0) shake--;

  // Stars
  for (let star of stars) {
    star.x -= star.speed;
    if (star.x < 0) star.x = canvas.width + Math.random() * 100;
    star.alpha += (Math.random() - 0.5) * 0.05;
    if (star.alpha < 0) star.alpha = 0;
    if (star.alpha > 1) star.alpha = 1;
  }

  // Box movement
  if (box) {
    box.x += box.vx;
    box.y = groundHeight(box.x) - box.h;
    if (box.x - camX < -100) {
      // Respawn a new box further ahead
      spawnBox(camX + canvas.width + 400);
    }

    // Collision with skater
    let sx = skater.x;
    let sy = skater.y;
    if (sx > box.x - box.w/2 && sx < box.x + box.w/2 && sy > box.y - box.h && sy < box.y + box.h) {
      skater.vx = -skater.vx * 0.5;
      skater.vy = -6;
      shake = 10;
    }
  }

  // Background
  ctx.fillStyle = "#000010";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars
  for (let star of stars) {
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Banner
  ctx.fillStyle = "gold";
  ctx.font = "32px Arial";
  ctx.fillText("GoldyPorter Skate Park", canvas.width/2 - 150, 60);

  // Hills
  ctx.strokeStyle = "white";
  ctx.shadowBlur = 10;
  ctx.shadowColor = "white";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= canvas.width; x++) {
    let gx = x + camX;
    let gy = groundHeight(gx);
    if (x === 0) ctx.moveTo(x, gy);
    else ctx.lineTo(x, gy);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Draw cones (plain cyan)
  for (let obs of cones) {
    ctx.strokeStyle = "cyan";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(obs.x - camX, obs.y + obs.h);
    ctx.lineTo(obs.x - camX + obs.w/2, obs.y);
    ctx.lineTo(obs.x - camX + obs.w, obs.y + obs.h);
    ctx.closePath();
    ctx.stroke();
  }

  // Draw glowing box
  if (box) {
    ctx.strokeStyle = "cyan";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 20;
    ctx.shadowColor = "cyan";
    ctx.strokeRect(box.x - camX - box.w/2, box.y, box.w, box.h);
    ctx.shadowBlur = 0;
  }

  // Skater
  let sx = skater.x - camX + (shake ? Math.random() * 6 - 3 : 0);
  let sy = skater.y + (shake ? Math.random() * 6 - 3 : 0);

  // Skateboard
  ctx.fillStyle = "#555";
  ctx.beginPath();
  ctx.roundRect(sx - 25, sy - 10, 50, 10, 5);
  ctx.fill();
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(sx - 20, sy, 5, 0, Math.PI * 2);
  ctx.arc(sx + 20, sy, 5, 0, Math.PI * 2);
  ctx.fill();

  // Stickman
  ctx.strokeStyle = "red";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sx, sy - 50, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx, sy - 40);
  ctx.lineTo(sx, sy - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx, sy - 35);
  ctx.lineTo(sx - 15, sy - 20);
  ctx.moveTo(sx, sy - 35);
  ctx.lineTo(sx + 15, sy - 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx, sy - 10);
  ctx.lineTo(sx - 10, sy);
  ctx.moveTo(sx, sy - 10);
  ctx.lineTo(sx + 10, sy);
  ctx.stroke();

  requestAnimationFrame(update);
}

update();
