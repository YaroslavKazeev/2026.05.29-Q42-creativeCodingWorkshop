let refractionShader;
let textGraphics;
let font;
let lastMouseMoveTime = 0;
let idleDelay = 5000; // 5 seconds in milliseconds

function preload() {
  // Load the shader
  refractionShader = loadShader(
    "shaders/refraction.vert",
    "shaders/refraction.frag",
  );

  // Load the font
  font = loadFont("shaders/JetBrainsMono-Bold.ttf");
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  setupRecordButton();

  pixelDensity(1);

  // Create graphics buffer for text
  textGraphics = createGraphics(width, height);
  textGraphics.pixelDensity(1);

  // Setup text
  textGraphics.textFont(font);
  textGraphics.textAlign(CENTER, CENTER);

  drawText();
}

function drawText() {
  textGraphics.background(255);
  textGraphics.fill(0);
  textGraphics.textSize(min(width, height) * 0.08);

  let message = "AGENCY AT NIGHT 26";
  let subtext = "Creative Coding";

  textGraphics.textSize(min(width, height) * 0.1);
  textGraphics.text(message, width / 2, height / 2 - 50);

  textGraphics.textSize(min(width, height) * 0.03);
  textGraphics.text(subtext, width / 2, height / 2 + 50);
}

function draw() {
  // Apply shader
  shader(refractionShader);

  // Track mouse movement
  let mouseMoved = dist(mouseX, mouseY, pmouseX, pmouseY) > 1;
  if (mouseMoved) {
    lastMouseMoveTime = millis();
  }

  // Check if idle animation should be active
  let timeSinceLastMove = millis() - lastMouseMoveTime;
  let isIdle = timeSinceLastMove > idleDelay;

  let refractionX, refractionY;

  if (isIdle) {
    // Gentle circular idle animation
    let angle = frameCount * 0.02;
    let radius = min(width, height) * 0.15;
    refractionX = width / 2 + cos(angle) * radius;
    refractionY = height / 2 + sin(angle) * radius;
  } else {
    // Use actual mouse position
    refractionX = mouseX;
    refractionY = mouseY;
  }

  // Pass uniforms to shader
  refractionShader.setUniform("tex0", textGraphics);
  refractionShader.setUniform("u_resolution", [width, height]);
  refractionShader.setUniform("u_mouse", [refractionX, refractionY]);
  refractionShader.setUniform("u_radius", 0.2); // Radius of refraction effect
  refractionShader.setUniform("u_strength", 0.03); // Reduced strength for subtler effect

  // Draw a rectangle to apply shader to entire canvas
  noStroke();
  rect(-width / 2, -height / 2, width, height);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  // Recreate text graphics with new dimensions
  textGraphics = createGraphics(width, height);
  textGraphics.pixelDensity(1);
  textGraphics.textFont(font);
  textGraphics.textAlign(CENTER, CENTER);

  drawText();
}
