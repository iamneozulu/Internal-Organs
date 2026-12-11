varying vec3 vColor;
varying float vAlpha;

void main() {
  // Hard-edged square sprites instead of soft round dots: 8-bit blood.
  vec2 p = gl_PointCoord;
  if (p.x < 0.18 || p.x > 0.82 || p.y < 0.18 || p.y > 0.82) discard;
  if (vAlpha < 0.01) discard;

  gl_FragColor = vec4(vColor, vAlpha);
  #include <colorspace_fragment>
}
