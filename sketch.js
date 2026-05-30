let textGraphics;
let displayText = "REFRACTION";
let gridSize = 8; // Size of grid cells for distortion

function setup() {
  createCanvas(windowWidth, windowHeight);
  setupRecordButton();

  // Create a graphics buffer for the text
  textGraphics = createGraphics(width, height);
  textGraphics.background(255);
  textGraphics.fill(0);
  textGraphics.textAlign(CENTER, CENTER);
  textGraphics.textSize(120);
  textGraphics.textStyle(BOLD);
  textGraphics.text(
    displayText,
    textGraphics.width / 2,
    textGraphics.height / 2
  );
}

function draw() {
  background(255);

  // Refraction parameters
  let refractionRadius = 200;
  let refractionStrength = 30;

  // Draw the text with mesh distortion
  push();

  for (let y = 0; y < height; y += gridSize) {
    for (let x = 0; x < width; x += gridSize) {
      // Calculate distance from mouse
      let dx = x - mouseX;
      let dy = y - mouseY;
      let distance = sqrt(dx * dx + dy * dy);

      // Calculate displacement
      let offsetX = 0;
      let offsetY = 0;

      if (distance < refractionRadius && distance > 0) {
        // Create glass-like distortion
        let force = (refractionRadius - distance) / refractionRadius;
        force = pow(force, 2); // Smooth falloff
        let angle = atan2(dy, dx);

        // Radial displacement
        offsetX = cos(angle) * force * refractionStrength;
        offsetY = sin(angle) * force * refractionStrength;
      }

      // Draw a piece of the text image with displacement
      let srcX = x;
      let srcY = y;
      let destX = x + offsetX;
      let destY = y + offsetY;

      copy(
        textGraphics,
        srcX,
        srcY,
        gridSize,
        gridSize,
        destX,
        destY,
        gridSize,
        gridSize
      );
    }
  }

  pop();

  // Add glowing effect around mouse
  push();
  blendMode(MULTIPLY);

  // Draw multiple layers of glow with decreasing opacity
  for (let i = 8; i > 0; i--) {
    let glowSize = 250 * (i / 8);
    let alpha = 80 * (i / 8);

    noStroke();
    fill(255, 180, 50, alpha); // Warm glow color
    ellipse(mouseX, mouseY, glowSize * 2, glowSize * 2);
  }

  blendMode(BLEND);
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  textGraphics = createGraphics(width, height);
  textGraphics.background(255);
  textGraphics.fill(0);
  textGraphics.textAlign(CENTER, CENTER);
  textGraphics.textSize(120);
  textGraphics.textStyle(BOLD);
  textGraphics.text(
    displayText,
    textGraphics.width / 2,
    textGraphics.height / 2
  );
}
