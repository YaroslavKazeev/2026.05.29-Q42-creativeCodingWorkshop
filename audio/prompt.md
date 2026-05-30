# Audio-Reactive Particle System

A p5.js particle system in black and white that loops an animation and responds to audio input from an MP3 file, with kick detection driving particle explosions and mid frequencies driving a strobe effect.

---

## Prompts used to build this

**1.** Create a p5.js particle system in black and white that loops an animation, but responds to audio input while the animation is looping. Use the screenshots as inspiration for the visuals

**2.** Make the particles 'explode/blast' when low frequencies come in from the audio input, and make the particles flicker when medium to high frequencies come from the audio

**3.** I added a mp3 file to the audio example. Can you add a play/stop button for the audio, and use the audio as input stream for the animation?

**4.** Rework the audio effect on the particles. The low frequencies (kick + bass) of the audio should 'blast' all individual particles from their current path outwards, and get back to their original path when low frequencies are gone. The mid frequencies should make the particles 'flicker', like a strobe light effect.

**5.** The bass frequency range should be lower so it responds better to the kick and bass. The explosion animation should be a bit more subtle.

**6.** I want more snappier animations based on the audio

**7.** The kick isn't really showing in the animation. Can you reset the animation system and rethink the audio animation system? I use a bass heavy UK garage type song in order for audio input, and want the animation to trigger on the kick

**8.** Can you add a temporary kick detection ui element so I can debug the kick detection?

**9.** The bass is interfering with the kick detection. Can you find a smart way to differentiate the kick from the bass? Maybe by quick amplitude change?

---

## What it does

- Loops a black-and-white particle animation that cycles between two visual states: a vertical column of rising particles with ring interference patterns (dark background, white particles) and an organic blob that spirals into a dark vortex (light background, dark particles)
- Detects kick drums using a fast-attack/slow-release envelope onset detector — immune to sustained bass because it measures *how fast* the envelope rises, not how loud it is
- On each kick: fires a radial velocity impulse that blasts all particles outward from their current positions, with a quick snap-back as velocity decays
- Mid and treble frequencies drive a global strobe effect — a square-wave oscillator whose frequency scales from 5 to 18 Hz with the mid energy level
- Play/stop button drawn on the canvas (bottom-right) toggles the MP3 loop and starts the Web Audio context on first click
- Debug panel (top-left) shows the FASR envelope, onset strength, and onset ratio in real time for tuning kick sensitivity

## Dependencies added to index.html

```html
<script src="https://cdn.jsdelivr.net/npm/p5@1.11.3/lib/p5.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/p5@1.11.3/lib/addons/p5.sound.min.js"></script>
```
