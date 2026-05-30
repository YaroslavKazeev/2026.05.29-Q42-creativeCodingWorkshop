let sound, fft, amplitude;
let particles = [];
let frame = 0;
const CYCLE = 540;
const N = 1100;

let sVol = 0,
  sMid = 0,
  sTreble = 0;
let blastFlash = 0;
let isPlaying = false;

// FASR onset kick detection
let kickEnv = 0; // fast-attack / slow-release envelope
let kickPrevEnv = 0; // envelope value last frame
let kickOnsetAvg = 0; // running average of onset strength (adaptive threshold)
let kickCooldown = 0;

function preload() {
  sound = loadSound(
    "audio/assets/audio/skappakam%20-%20red%20tape%5Bshortened%5D.mp3",
  );
}

// ─── Particle ────────────────────────────────────────────────────────────────

class Particle {
  constructor() {
    this.s1 = random(10000);
    this.s2 = random(10000);
    this.bvx = 0;
    this.bvy = 0;
    this.px = 0;
    this.py = 0;
    this.spawn();
    this.life = random(this.maxLife);
  }

  spawn() {
    this.angle = random(TWO_PI);
    this.baseR = pow(random(), 1.4) * 85;
    this.speed = random(0.4, 1.7);
    this.maxLife = random(70, 230);
    this.sz = random(1.2, 4.8);
    this.isRing = random() < 0.27;
    if (this.isRing) this.baseR = floor(random(4)) * 22 + 12;
    this.life = 0;
  }

  blast(mag, cx, cy) {
    let dx = this.px - cx;
    let dy = this.py - cy;
    let d = sqrt(dx * dx + dy * dy) || 1;
    this.bvx += (dx / d) * mag;
    this.bvy += (dy / d) * mag;
  }

  update(boost) {
    this.life += this.speed * boost;
    if (this.life > this.maxLife) this.spawn();
    // Tight decay — punches out and snaps back quickly
    this.bvx *= 0.72;
    this.bvy *= 0.72;
  }

  draw(bc, cx, cy) {
    let t = this.life / this.maxLife;
    let nv = noise(this.s1, t * 1.3) - 0.5;

    // Column
    let r = this.isRing
      ? this.baseR + sin(t * TWO_PI * 2.5) * 9 + sVol * 45
      : this.baseR + abs(nv) * 75 * (1 + sVol * 2.2);
    let colA = this.angle + t * (this.isRing ? 2.2 : 0.45) + nv * 0.4;
    let colX = cx + cos(colA) * r;
    let colY = cy + height * 0.48 - t * height * 1.18;

    // Blob
    let bd = (1 - pow(t, 1.25)) * (65 + noise(this.s2, t * 0.4) * 170);
    let blobA =
      this.angle + t * 1.35 + noise(this.s2 + t) * PI + sMid * t * 0.9;
    let blobX = cx + cos(blobA) * bd;
    let blobY = cy + sin(blobA) * bd * 0.87;

    let x = lerp(blobX, colX, bc);
    let y = lerp(blobY, colY, bc);

    x += (noise(this.s1 + 300, frame * 0.036) - 0.5) * sVol * 24;
    y += (noise(this.s1 + 600, frame * 0.036) - 0.5) * sVol * 24;

    // Kick blast displacement
    x += this.bvx;
    y += this.bvy;

    this.px = x;
    this.py = y;

    let alpha = sin(t * PI) * (175 + sVol * 80);
    fill(bc * 255, alpha);
    circle(x, y, this.sz * (1 + sVol * 1.9));
  }
}

// ─── Setup ───────────────────────────────────────────────────────────────────

function setup() {
  createCanvas(windowWidth, windowHeight);
  setupRecordButton();

  noStroke();

  fft = new p5.FFT(0.8, 256);
  fft.setInput(sound);
  amplitude = new p5.Amplitude(0.6);
  amplitude.setInput(sound);

  for (let i = 0; i < N; i++) particles.push(new Particle());
}

// ─── Draw ────────────────────────────────────────────────────────────────────

function draw() {
  fft.analyze();

  // ── Kick detection: FASR envelope onset ─────────────────────────────────────
  // Monitors 80–200 Hz (kick body + upper harmonics, above the sub-bass floor).
  // Fast attack grabs the transient peak; slow release holds it.
  // The ONSET is how much the envelope ROSE this frame — sustained bass produces
  // a near-zero onset even when loud; a kick drum produces a sharp spike.
  // An adaptive average auto-calibrates the threshold to the song's energy.
  let rawKick = fft.getEnergy(80, 200) / 255;
  kickPrevEnv = kickEnv;
  kickEnv =
    rawKick > kickEnv
      ? lerp(kickEnv, rawKick, 0.65) // fast attack — grabs peak within 1–2 frames
      : lerp(kickEnv, rawKick, 0.05); // slow release — sustains so bass doesn't reset it

  let onset = max(0, kickEnv - kickPrevEnv);
  kickOnsetAvg = lerp(kickOnsetAvg, onset, 0.08); // adapts to song's average onset
  let onsetRatio = kickOnsetAvg > 0.0005 ? onset / kickOnsetAvg : 0;

  if (onsetRatio > 3.5 && onset > 0.006 && kickCooldown <= 0) {
    let cx = width / 2,
      cy = height / 2;
    for (let p of particles) p.blast(130, cx, cy);
    blastFlash = 1;
    kickCooldown = 12;
  }
  if (kickCooldown > 0) kickCooldown--;
  blastFlash *= 0.75;

  // ── Other audio — fast lerps for immediate response ─────────────────────────
  let rawVol = constrain(amplitude.getLevel() / 0.2, 0, 1);
  sVol = lerp(sVol, rawVol, 0.25);
  sMid = lerp(sMid, fft.getEnergy("mid") / 255, 0.2);
  sTreble = lerp(sTreble, fft.getEnergy("treble") / 255, 0.25);

  // ── Mid/treble strobe ────────────────────────────────────────────────────────
  let sMidHigh = constrain(
    max(sMid * 0.6 + sTreble * 0.4, sTreble * 1.1),
    0,
    1,
  );
  let strobeHz = sMidHigh > 0.18 ? map(sMidHigh, 0.18, 1, 5, 18, true) : 0;
  let strobePeriod = strobeHz > 0 ? max(2, round(60 / strobeHz)) : 99999;
  let strobeOn = frame % strobePeriod < strobePeriod / 2;

  // ── Phase ────────────────────────────────────────────────────────────────────
  let phase = (frame % CYCLE) / CYCLE;
  let bc = (cos(phase * TWO_PI) + 1) / 2;
  let cx = width / 2,
    cy = height / 2;

  // Faster background fade → crisper motion; near-instant clear during strobe-off
  let bgAlpha = strobeOn ? 32 + sVol * 14 : 140;
  background((1 - bc) * 255, bgAlpha);

  // Kick flash
  if (blastFlash > 0.02) {
    fill(bc > 0.5 ? 255 : 0, blastFlash * 70);
    rect(0, 0, width, height);
  }

  // Column glow — pulses on kick
  if (bc > 0.25) {
    let ga = (bc - 0.25) / 0.75;
    let gs = 20 + sVol * 60 + blastFlash * 90;
    for (let r = gs * 3.5; r > 2; r *= 0.72) {
      fill(255, ga * 18 * (1 - r / (gs * 3.5)));
      ellipse(cx, cy * 0.88, r * 0.32, r);
    }
  }

  // Blob vortex — pulses on kick
  if (bc < 0.72) {
    let va = (0.72 - bc) / 0.72;
    let vs = 18 + blastFlash * 70;
    for (let r = vs * 4.5; r > 2; r *= 0.72) {
      fill(0, va * 30 * (1 - r / (vs * 4.5)));
      circle(cx, cy, r);
    }
  }

  // Particles update always; draw only when strobe is on
  for (let p of particles) {
    p.update(1 + sVol * 3);
    if (strobeOn) p.draw(bc, cx, cy);
  }

  drawButton();
  drawKickDebug();
  frame++;
}

// ─── Kick debug UI ───────────────────────────────────────────────────────────

function drawKickDebug() {
  const x = 16,
    y = 16,
    w = 180,
    row = 18;
  let barW = w - 46;
  let onset = max(0, kickEnv - kickPrevEnv);
  let onsetRatio = kickOnsetAvg > 0.0005 ? onset / kickOnsetAvg : 0;
  noStroke();

  // Panel background
  fill(0, 0, 0, 160);
  rect(x - 6, y - 6, w + 12, row * 5 + 12, 4);

  // Row 1 — envelope level (80–200 Hz)
  fill(60);
  rect(x + 46, y, barW, row - 4, 2);
  fill(180, 180, 255);
  rect(x + 46, y, kickEnv * barW, row - 4, 2);

  // Row 2 — raw onset this frame (how fast env is rising)
  fill(60);
  rect(x + 46, y + row, barW, row - 4, 2);
  fill(80, 220, 160);
  rect(x + 46, y + row, min(onset * barW * 20, barW), row - 4, 2);

  // Row 3 — onset ratio with threshold line at 3.5
  fill(60);
  rect(x + 46, y + row * 2, barW, row - 4, 2);
  fill(onsetRatio > 3.5 ? color(255, 80, 80) : color(255, 200, 60));
  rect(
    x + 46,
    y + row * 2,
    min(map(onsetRatio, 0, 6, 0, barW), barW),
    row - 4,
    2,
  );
  let thrX = map(3.5, 0, 6, 0, barW);
  fill(255, 200);
  rect(x + 46 + thrX, y + row * 2 - 2, 2, row);

  // Row 4 — KICK dot
  let dotBright = blastFlash * 255;
  fill(dotBright, dotBright < 200 ? dotBright * 0.4 : dotBright, 0);
  circle(x + 10, y + row * 3.5, 22);

  // Labels
  fill(200);
  textSize(10);
  textAlign(LEFT, CENTER);
  text("env", x, y + row * 0.5);
  text("onset", x, y + row * 1.5);
  text("ratio", x, y + row * 2.5);
  text(nf(onsetRatio, 1, 1) + "x", x + 46 + barW + 4, y + row * 2.5);
  text("KICK", x + 2, y + row * 3.5);
  text("thr 3.5x", x + 46, y + row * 4.3);
  textAlign(LEFT, BASELINE);
}

// ─── Button ──────────────────────────────────────────────────────────────────

function buttonPos() {
  return { x: width - 45, y: height - 45, r: 22 };
}

function drawButton() {
  let { x, y, r } = buttonPos();
  let over = dist(mouseX, mouseY, x, y) < r;
  noStroke();
  fill(120, over ? 80 : 50);
  circle(x, y, r * 2);
  fill(220, over ? 230 : 180);
  if (isPlaying) {
    rect(x - 7, y - 7, 5, 14, 1);
    rect(x + 2, y - 7, 5, 14, 1);
  } else {
    triangle(x - 5, y - 8, x - 5, y + 8, x + 9, y);
  }
}

// ─── Input ───────────────────────────────────────────────────────────────────

function mousePressed() {
  let { x, y, r } = buttonPos();
  if (dist(mouseX, mouseY, x, y) < r) {
    userStartAudio().then(() => {
      if (isPlaying) {
        sound.stop();
        isPlaying = false;
      } else {
        sound.loop();
        isPlaying = true;
      }
    });
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
