function setup() {
  createCanvas(windowWidth, windowHeight);
  setupRecordButton();
}

function draw() {
  background(255, 0, 50);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
