let font;
let pts = [];
const TXT = "Agency At Night 26";
const REPEL_RADIUS = 160;
const REPEL_STRENGTH = 110;
const PADDING = 80;
const SPRING_K = 0.12;
const DAMPING = 0.72;

function preload() {
  font = loadFont("fonts/JetBrainsMono-Bold.ttf");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  setupRecordButton();
  buildPoints();
}

function fitFontSize() {
  let size = 200;
  while (size > 8) {
    let bb = font.textBounds(TXT, 0, 0, size);
    if (bb.w <= width - PADDING && bb.h <= height - PADDING) return size;
    size -= 1;
  }
  return size;
}

function buildPoints() {
  let fontSize = fitFontSize();

  pts = font.textToPoints(TXT, 0, 0, fontSize, {
    sampleFactor: 0.22,
    simplifyThreshold: 0,
  });

  let bb = font.textBounds(TXT, 0, 0, fontSize);
  let offX = width / 2 - bb.w / 2;
  let offY = height / 2 + bb.h / 2;

  for (let p of pts) {
    p.x = p.x + offX;
    p.y = p.y + offY;
    p.ox = p.x;
    p.oy = p.y;
    p.vx = 0;
    p.vy = 0;
  }
}

function draw() {
  background(5, 5, 18);

  for (let p of pts) {
    let d = dist(mouseX, mouseY, p.ox, p.oy);

    let tx = p.ox;
    let ty = p.oy;

    if (d < REPEL_RADIUS) {
      let force = pow(1 - d / REPEL_RADIUS, 0.5);
      let angle = atan2(p.oy - mouseY, p.ox - mouseX);
      tx = p.ox + cos(angle) * force * REPEL_STRENGTH;
      ty = p.oy + sin(angle) * force * REPEL_STRENGTH;
    }

    p.vx += (tx - p.x) * SPRING_K;
    p.vy += (ty - p.y) * SPRING_K;
    p.vx *= DAMPING;
    p.vy *= DAMPING;
    p.x += p.vx;
    p.y += p.vy;

    let displacement = dist(p.x, p.y, p.ox, p.oy);
    let t = map(displacement, 0, REPEL_STRENGTH, 0, 1);

    // Rest: warm white — displaced: electric cyan/violet
    let r = lerp(220, 140, t);
    let g = lerp(210, 80, t);
    let b = lerp(255, 255, t);
    let a = lerp(200, 255, t);
    let sw = lerp(1.8, 3.2, t);

    strokeWeight(sw);
    stroke(r, g, b, a);
    point(p.x, p.y);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  buildPoints();
}
