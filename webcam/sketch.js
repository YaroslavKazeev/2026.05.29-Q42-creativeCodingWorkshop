let video;
let faceapi;
let faces = [];
let modelLoaded = false;

// Visual state
let scanY = 0;
let glitchFrames = 0;
let noiseOffset = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  setupRecordButton();

  textFont("monospace");

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  const options = { withLandmarks: true, withDescriptors: false };
  faceapi = ml5.faceApi(video, options, () => {
    modelLoaded = true;
    faceapi.detect(onFaces);
  });
}

function onFaces(err, results) {
  if (!err) faces = results;
  faceapi.detect(onFaces);
}

// Pull box/landmark data from either ml5 API format (_x vs x)
function getBox(face) {
  const b = face.detection._box || face.detection.box;
  return {
    x: b._x !== undefined ? b._x : b.x,
    y: b._y !== undefined ? b._y : b.y,
    w: b._width !== undefined ? b._width : b.width,
    h: b._height !== undefined ? b._height : b.height,
  };
}

function getLandmarks(face) {
  if (!face.landmarks) return [];
  const pts = face.landmarks._positions || face.landmarks.positions || [];
  return pts.map((p) => ({
    x: p._x !== undefined ? p._x : p.x,
    y: p._y !== undefined ? p._y : p.y,
  }));
}

function draw() {
  background(8, 4, 18);

  drawVideo();
  drawScanlines();

  const sx = width / video.width;
  const sy = height / video.height;

  // Draw face geometry inside a mirrored transform to match the flipped video
  push();
  translate(width, 0);
  scale(-1, 1);
  for (let face of faces) {
    const box = getBox(face);
    const pts = getLandmarks(face);
    const bx = box.x * sx;
    const by = box.y * sy;
    const bw = box.w * sx;
    const bh = box.h * sy;

    drawLandmarkMesh(pts, sx, sy);
    drawFaceBox(bx, by, bw, bh);
    drawCornerBrackets(bx, by, bw, bh);
    drawCrosshair(bx + bw / 2, by + bh / 2);
  }
  pop();

  // Labels drawn outside the flip transform — convert x manually so text reads correctly
  for (let face of faces) {
    const box = getBox(face);
    const bx = width - box.x * sx - box.w * sx;
    const by = box.y * sy;
    const bw = box.w * sx;
    const bh = box.h * sy;
    drawFaceLabels(bx, by, bw, bh);
  }

  drawHUD();

  if (glitchFrames > 0) {
    drawGlitch();
    glitchFrames--;
  }
  if (random() < 0.04) glitchFrames = floor(random(2, 5));

  noiseOffset += 0.01;
}

// ─── Video ────────────────────────────────────────────────────────────────────

function drawVideo() {
  push();
  // Mirror + fit to canvas
  translate(width, 0);
  scale(-1, 1);

  // Dark desaturated tint with slight cyan cast
  tint(80, 160, 200, 220);
  image(video, 0, 0, width, height);
  noTint();
  pop();

  // Dark vignette
  noStroke();
  const vg = drawingContext.createRadialGradient(
    width / 2,
    height / 2,
    height * 0.3,
    width / 2,
    height / 2,
    height * 0.9,
  );
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.75)");
  drawingContext.fillStyle = vg;
  drawingContext.fillRect(0, 0, width, height);
}

// ─── Scanlines ────────────────────────────────────────────────────────────────

function drawScanlines() {
  // Static scanlines
  stroke(0, 0, 0, 45);
  strokeWeight(1);
  for (let y = 0; y < height; y += 3) line(0, y, width, y);

  // Moving bright scan bar
  scanY = (scanY + 1.5) % height;
  noStroke();
  for (let i = 0; i < 6; i++) {
    const alpha = map(i, 0, 6, 60, 0);
    fill(0, 220, 255, alpha);
    rect(0, scanY - i * 3, width, 3);
  }
}

// ─── Face box with neon glow ───────────────────────────────────────────────

function drawFaceBox(x, y, w, h) {
  const pad = 18;
  const rx = x - pad;
  const ry = y - pad;
  const rw = w + pad * 2;
  const rh = h + pad * 2;

  noFill();
  // Outer glow layers
  for (let i = 5; i >= 1; i--) {
    stroke(0, 230, 255, 12 + i * 8);
    strokeWeight(i * 3);
    rect(rx, ry, rw, rh);
  }
  // Core line
  stroke(0, 230, 255, 255);
  strokeWeight(1.2);
  rect(rx, ry, rw, rh);

  // Inner accent line (magenta)
  stroke(220, 0, 255, 100);
  strokeWeight(0.8);
  rect(rx + 3, ry + 3, rw - 6, rh - 6);
}

// ─── Corner brackets ─────────────────────────────────────────────────────────

function drawCornerBrackets(x, y, w, h) {
  const pad = 18;
  const cx = x - pad;
  const cy = y - pad;
  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const len = min(cw, ch) * 0.18;

  stroke(0, 255, 200);
  strokeWeight(3);
  noFill();

  // TL
  line(cx, cy + len, cx, cy);
  line(cx, cy, cx + len, cy);
  // TR
  line(cx + cw - len, cy, cx + cw, cy);
  line(cx + cw, cy, cx + cw, cy + len);
  // BL
  line(cx, cy + ch - len, cx, cy + ch);
  line(cx, cy + ch, cx + len, cy + ch);
  // BR
  line(cx + cw - len, cy + ch, cx + cw, cy + ch);
  line(cx + cw, cy + ch, cx + cw, cy + ch - len);

  // Animated tick on each bracket
  const tick = (frameCount * 1.5) % len;
  stroke(255, 255, 255, 200);
  strokeWeight(2);
  point(cx + tick, cy);
  point(cx + cw, cy + tick);
  point(cx, cy + ch - tick);
  point(cx + cw - tick, cy + ch);
}

// ─── Crosshair ───────────────────────────────────────────────────────────────

function drawCrosshair(cx, cy) {
  const size = 22;
  const gap = 6;

  noFill();
  // Glow
  for (let i = 3; i >= 1; i--) {
    stroke(255, 0, 200, 25 * i);
    strokeWeight(i * 2.5);
    line(cx - size, cy, cx - gap, cy);
    line(cx + gap, cy, cx + size, cy);
    line(cx, cy - size, cx, cy - gap);
    line(cx, cy + gap, cx, cy + size);
  }
  stroke(255, 0, 200, 255);
  strokeWeight(1.2);
  line(cx - size, cy, cx - gap, cy);
  line(cx + gap, cy, cx + size, cy);
  line(cx, cy - size, cx, cy - gap);
  line(cx, cy + gap, cx, cy + size);

  // Pulsing circle
  const r = 6 + sin(frameCount * 0.1) * 2;
  stroke(255, 0, 200, 180);
  strokeWeight(1);
  ellipse(cx, cy, r * 2);
}

// ─── Landmark mesh ───────────────────────────────────────────────────────────

function drawLandmarkMesh(pts, sx, sy) {
  if (pts.length < 68) return;

  // Jawline (0–16), brows (17–26), nose (27–35), eyes (36–47), mouth (48–67)
  const groups = [
    { range: [0, 16], color: [0, 255, 200, 80] },
    { range: [17, 26], color: [0, 200, 255, 90] },
    { range: [27, 35], color: [0, 200, 255, 90] },
    { range: [36, 41], color: [220, 0, 255, 90], close: true },
    { range: [42, 47], color: [220, 0, 255, 90], close: true },
    { range: [48, 59], color: [255, 80, 0, 90], close: true },
    { range: [60, 67], color: [255, 80, 0, 80], close: true },
  ];

  noFill();
  strokeWeight(1);
  for (const g of groups) {
    stroke(...g.color);
    beginShape();
    for (let i = g.range[0]; i <= g.range[1]; i++) {
      vertex(pts[i].x * sx, pts[i].y * sy);
    }
    if (g.close) endShape(CLOSE);
    else endShape();
  }

  // Dots
  noStroke();
  for (const p of pts) {
    fill(0, 255, 180, 160);
    ellipse(p.x * sx, p.y * sy, 2.5, 2.5);
  }
}

// ─── Face data labels ─────────────────────────────────────────────────────────

function drawFaceLabels(x, y, w, h) {
  const pad = 18;
  const lx = x - pad;
  const ty = y - pad;

  textSize(10);
  noStroke();

  // Fake dynamic values
  const fid = str(floor(noise(noiseOffset) * 999999)).padStart(6, "0");
  const conf = nf(0.94 + noise(noiseOffset + 10) * 0.05, 1, 3);
  const threat = noise(noiseOffset + 20) > 0.7 ? "HIGH" : "CLEAR";
  const threatCol = threat === "HIGH" ? [255, 60, 0] : [0, 255, 180];

  fill(0, 220, 255, 210);
  text(`ID: ${fid}`, lx, ty - 24);
  text(`CNF: ${conf}`, lx, ty - 12);

  fill(...threatCol, 220);
  text(`THREAT: ${threat}`, lx + w + pad * 2 - 80, ty - 12);

  // Progress bar (neural analysis)
  const bw = w + pad * 2;
  const prog = 0.6 + noise(noiseOffset + 5) * 0.4;
  noStroke();
  fill(0, 50, 60, 180);
  rect(lx, ty + h + pad * 2 + 4, bw, 4);
  fill(0, 220, 255, 220);
  rect(lx, ty + h + pad * 2 + 4, bw * prog, 4);
  fill(0, 220, 255, 150);
  textSize(9);
  text("NEURAL SCAN " + nf(prog * 100, 1, 0) + "%", lx, ty + h + pad * 2 + 16);
}

// ─── Global HUD ───────────────────────────────────────────────────────────────

function drawHUD() {
  // Top bar
  fill(0, 0, 0, 160);
  noStroke();
  rect(0, 0, width, 38);
  stroke(0, 220, 255, 60);
  strokeWeight(1);
  line(0, 38, width, 38);

  fill(0, 220, 255, 220);
  noStroke();
  textSize(12);
  text("▶ CYBERSCAN v2.1  |  FACIAL RECOGNITION ACTIVE", 16, 24);

  fill(0, 220, 255, 140);
  textSize(10);
  const ts = nf(frameCount, 7);
  text(`FRAME: ${ts}`, width - 140, 24);

  // Bottom bar
  fill(0, 0, 0, 160);
  noStroke();
  rect(0, height - 36, width, 36);
  stroke(0, 220, 255, 60);
  strokeWeight(1);
  line(0, height - 36, width, height - 36);

  noStroke();
  fill(220, 0, 255, 200);
  textSize(11);
  text(`TARGETS LOCKED: ${faces.length}`, 16, height - 14);

  if (!modelLoaded) {
    fill(255, 160, 0, 220);
    text("LOADING NEURAL MODEL...", width / 2 - 90, height - 14);
  }

  // Corner deco
  stroke(0, 220, 255, 100);
  strokeWeight(2);
  const cl = 28;
  // TL
  line(0, cl, 0, 0);
  line(0, 0, cl, 0);
  // TR
  line(width - cl, 0, width, 0);
  line(width, 0, width, cl);
  // BL
  line(0, height - cl, 0, height);
  line(0, height, cl, height);
  // BR
  line(width - cl, height, width, height);
  line(width, height, width, height - cl);
}

// ─── Glitch ───────────────────────────────────────────────────────────────────

function drawGlitch() {
  const slices = floor(random(2, 5));
  for (let i = 0; i < slices; i++) {
    const gy = floor(random(height));
    const gh = floor(random(3, 18));
    const gx = floor(random(-30, 30));
    const slice = get(0, gy, width, gh);

    // Offset slice
    image(slice, gx, gy);

    // RGB split
    tint(255, 0, 0, 90);
    image(slice, gx + 4, gy);
    tint(0, 255, 255, 90);
    image(slice, gx - 4, gy);
    noTint();
  }

  // Flicker line
  if (random() < 0.5) {
    stroke(0, 255, 255, 40);
    strokeWeight(random(1, 3));
    const ly = random(height);
    line(0, ly, width, ly);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
