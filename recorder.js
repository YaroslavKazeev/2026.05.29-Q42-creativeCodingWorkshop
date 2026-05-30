let _recordButton;
let _isRecording = false;

function setupRecordButton() {
  _recordButton = createButton("Record GIF");
  _recordButton.style("font-size", "16px");
  _recordButton.style("padding", "10px 20px");
  _recordButton.style("border", "none");
  _recordButton.style("border-radius", "8px");
  _recordButton.style("background", "#ff3366");
  _recordButton.style("color", "white");
  _recordButton.style("cursor", "pointer");
  _recordButton.style("position", "absolute");
  _recordButton.style("z-index", "1000");
  _recordButton.style("left", "16px");
  _recordButton.style("bottom", "16px");
  _recordButton.mousePressed(_recordGif);
}

function _recordGif() {
  if (_isRecording) return;
  _isRecording = true;
  _recordButton.html("Recording...");
  _recordButton.style("background", "#666");
  saveGif("sketch", 5, { delay: 0, units: "seconds" });
  setTimeout(() => {
    _isRecording = false;
    _recordButton.html("Record GIF");
    _recordButton.style("background", "#ff3366");
  }, 6000);
}
