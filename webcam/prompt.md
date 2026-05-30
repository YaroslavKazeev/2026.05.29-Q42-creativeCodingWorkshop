# Cyberpunk Webcam Face Effect

A p5.js sketch that uses your webcam and ml5.js face detection to render a real-time cyberpunk HUD overlay on detected faces.

---

## Prompts used to build this

**1.** Create a p5.js webcam effect that puts a cyberpunk effect around someone's face

**2.** The facial rendering is mirrored on the webcam. Can you horizontally flip the drawing of the face, so it aligns with my face the whole time?

---

## What it does

- Detects faces in real time using ml5.js `faceApi` (68-point landmarks)
- Draws a glowing neon bounding box, corner brackets, and a pulsing crosshair around each face
- Renders a facial landmark wireframe (eyes, brows, nose, mouth, jawline) in different neon colors
- Shows animated HUD labels: face ID, confidence score, threat level, and a neural scan progress bar
- Applies scanlines, a scrolling scan bar, a vignette, and occasional glitch slices to the full screen
- Mirrors the video and all overlays so everything tracks correctly like a mirror

## Dependencies added to index.html

```html
<script src="https://cdn.jsdelivr.net/npm/p5@1.11.3/lib/p5.min.js"></script>
<script src="https://unpkg.com/ml5@0.12.2/dist/ml5.min.js"></script>
```
