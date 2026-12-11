attribute float aOffset;
attribute float aTrail;
attribute float aSize;

uniform sampler2D uPath;
uniform sampler2D uPathSplay;
uniform sampler2D uColor;
uniform float uTravel;
uniform float uTail;
uniform float uSize;
uniform float uPixelRatio;
uniform float uOpacity;
uniform float uDeox;
uniform vec3 uDeoxColor;
uniform float uSplay;

varying vec3 vColor;
varying float vAlpha;

void main() {
  float t = fract(aOffset + uTravel - aTrail * uTail);
  vec3 compact = texture2D(uPath, vec2(t, 0.5)).xyz;
  vec3 splayed = texture2D(uPathSplay, vec2(t, 0.5)).xyz;
  vec3 position = mix(compact, splayed, uSplay);
  vec3 color = texture2D(uColor, vec2(t, 0.5)).rgb;
  color = mix(color, uDeoxColor, uDeox);

  float seam = smoothstep(0.0, 0.012, t) * (1.0 - smoothstep(0.988, 1.0, t));
  float trailFade = 1.0 - aTrail * 0.3;
  vColor = color;
  vAlpha = seam * uOpacity * (0.95 - aTrail * 0.32);

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = (aSize * uSize * uPixelRatio * trailFade) / max(0.2, -mvPosition.z);
}
