precision mediump float;

varying vec2 vTexCoord;
uniform sampler2D tex0;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_radius;
uniform float u_strength;

void main() {
  // Flip texture coordinates for p5.js
  vec2 uv = vec2(vTexCoord.x, 1.0 - vTexCoord.y);

  // Calculate distance from mouse position
  vec2 center = u_mouse / u_resolution;
  float dist = distance(uv, center);

  // Create glass refraction effect within radius
  vec2 offset = vec2(0.0);
  if (dist < u_radius) {
    // Smooth falloff from center
    float factor = smoothstep(u_radius, 0.0, dist);

    // Calculate direction from mouse
    vec2 direction = normalize(uv - center);

    // Create lens-like distortion (reduced for less pinching)
    float displacement = factor * u_strength * 0.3;
    offset = direction * displacement * (1.0 - dist / u_radius);

    // Enhanced chromatic aberration for stronger glass effect
    float r = texture2D(tex0, uv + offset * 1.25).r;
    float g = texture2D(tex0, uv + offset).g;
    float b = texture2D(tex0, uv + offset * 0.75).b;

    gl_FragColor = vec4(r, g, b, 1.0);
  } else {
    // Outside refraction area, show normal texture
    gl_FragColor = texture2D(tex0, uv);
  }
}
