let particles = [];
let hueOffset = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  setupRecordButton();
  colorMode(HSB, 360, 100, 100, 1);
  background(0, 0, 10);
}

function draw() {
  // Very subtle fade effect (or skip for permanent trails)
  // Comment out the next 3 lines for permanent painting
  fill(0, 0, 10, 0.02);
  noStroke();
  rect(0, 0, width, height);

  // Update hue over time
  hueOffset = (hueOffset + 0.3) % 360;

  // Create particles on mouse movement
  if (mouseIsPressed || mouseX !== pmouseX || mouseY !== pmouseY) {
    let speed = dist(mouseX, mouseY, pmouseX, pmouseY);
    let numParticles = constrain(floor(speed / 5), 1, 10);

    for (let i = 0; i < numParticles; i++) {
      particles.push(new Particle(mouseX, mouseY, speed));
    }
  }

  // Update and draw particles
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].display();

    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }

  // Draw cursor glow
  drawCursorGlow();
}

function drawCursorGlow() {
  let distance = dist(mouseX, mouseY, pmouseX, pmouseY);
  let size = map(distance, 0, 50, 20, 80);

  // Multiple layers for glow effect
  for (let i = 3; i > 0; i--) {
    let alpha = 0.3 / i;
    fill((hueOffset + 180) % 360, 80, 100, alpha);
    noStroke();
    circle(mouseX, mouseY, size * i);
  }
}

class Particle {
  constructor(x, y, speed) {
    this.pos = createVector(x, y);
    let angle = random(TWO_PI);
    let mag = random(0.5, 3) + speed * 0.1;
    this.vel = p5.Vector.fromAngle(angle).mult(mag);
    this.acc = createVector(0, 0);

    this.lifespan = 500;
    this.maxLife = 500;
    this.size = random(3, 12);
    this.hue = (hueOffset + random(-30, 30) + 360) % 360;
    this.saturation = random(70, 100);
  }

  update() {
    // Add slight attraction to mouse when pressed
    if (mouseIsPressed) {
      let mouse = createVector(mouseX, mouseY);
      let attraction = p5.Vector.sub(mouse, this.pos);
      attraction.setMag(0.05);
      this.acc.add(attraction);
    }

    this.vel.add(this.acc);
    this.vel.mult(0.97); // Friction
    this.pos.add(this.vel);
    this.acc.mult(0);

    this.lifespan -= 1; // Slower decay for longer-lasting particles
  }

  display() {
    let alpha = map(this.lifespan, 0, this.maxLife, 0, 1);

    // Outer glow
    fill(this.hue, this.saturation, 100, alpha * 0.3);
    noStroke();
    circle(this.pos.x, this.pos.y, this.size * 2);

    // Inner particle
    fill(this.hue, this.saturation, 100, alpha);
    circle(this.pos.x, this.pos.y, this.size);
  }

  isDead() {
    return this.lifespan <= 0;
  }
}

function mousePressed() {
  // Create burst of particles on click
  for (let i = 0; i < 30; i++) {
    particles.push(new Particle(mouseX, mouseY, 20));
  }
}

function keyPressed() {
  // Press 'c' to clear canvas
  if (key === "c" || key === "C") {
    background(0, 0, 10);
    particles = [];
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(0, 0, 10);
}
