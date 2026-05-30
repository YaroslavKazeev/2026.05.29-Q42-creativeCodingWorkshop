let freqSlider, ampSlider, speedSlider, noiseAmtSlider, noiseScaleSlider;
let colorPickerLeft, colorPickerRight;
let time = 0;
const PANEL_HEIGHT = 80;

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight - PANEL_HEIGHT);
  cnv.style("display", "block");

  setupRecordButton();

  let controls = select("#controls");
  controls.style("height", PANEL_HEIGHT + "px");
  controls.style("display", "flex");
  controls.style("align-items", "center");
  controls.style("gap", "32px");
  controls.style("padding", "0 28px");
  controls.style("background", "#111");
  controls.style("border-bottom", "1px solid #2a2a2a");

  freqSlider = addControl("Frequency", controls, createSlider(0.5, 20, 3, 0.1));
  ampSlider = addControl(
    "Amplitude",
    controls,
    createSlider(10, height / 2, 120, 1),
  );
  speedSlider = addControl("Speed", controls, createSlider(0, 5, 1, 0.05));
  noiseAmtSlider = addControl(
    "Noise amount",
    controls,
    createSlider(0, 1, 0.3, 0.01),
  );
  noiseScaleSlider = addControl(
    "Noise scale",
    controls,
    createSlider(0.001, 0.02, 0.005, 0.001),
  );

  colorPickerLeft = addControl(
    "Color left",
    controls,
    createColorPicker("#ff0066"),
  );
  colorPickerRight = addControl(
    "Color right",
    controls,
    createColorPicker("#00aaff"),
  );
}

function addControl(label, parent, input) {
  let group = createElement("div");
  group.parent(parent);
  group.style("display", "flex");
  group.style("flex-direction", "column");
  group.style("align-items", "center");
  group.style("gap", "5px");

  let lbl = createElement("span", label);
  lbl.parent(group);
  lbl.style("font-size", "11px");
  lbl.style("letter-spacing", "0.05em");
  lbl.style("opacity", "0.5");
  lbl.style("text-transform", "uppercase");

  input.parent(group);
  return input;
}

function draw() {
  background(20);

  let freq = freqSlider.value();
  let amp = ampSlider.value();
  let speed = speedSlider.value();
  let noiseAmt = noiseAmtSlider.value();
  let noiseScale = noiseScaleSlider.value();
  time += speed * 0.02;

  let cLeft = colorPickerLeft.color();
  let cRight = colorPickerRight.color();

  strokeWeight(2.5);
  noFill();

  for (let x = 1; x <= width; x++) {
    let t = map(x, 0, width, 0, TWO_PI * freq) + time;
    let prevT = map(x - 1, 0, width, 0, TWO_PI * freq) + time;

    let noiseY =
      map(noise(x * noiseScale, time * 0.5), 0, 1, -1, 1) * amp * noiseAmt;
    let prevNoiseY =
      map(noise((x - 1) * noiseScale, time * 0.5), 0, 1, -1, 1) *
      amp *
      noiseAmt;

    let y = height / 2 + sin(t) * amp * (1 - noiseAmt) + noiseY;
    let prevY = height / 2 + sin(prevT) * amp * (1 - noiseAmt) + prevNoiseY;

    stroke(lerpColor(cLeft, cRight, x / width));
    line(x - 1, prevY, x, y);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight - PANEL_HEIGHT);
}
