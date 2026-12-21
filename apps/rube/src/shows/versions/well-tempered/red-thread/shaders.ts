/**
 * The shaders. Three kinds of thing are drawn, each a way that suits it, and all in linear light:
 *
 * - thread, as ribbons that face the camera. A ringing string is drawn as the eye sees one: spread over its swing, and
 *   brightest at the two edges where it turns back. Out of focus it spreads the same way. Its light is shared over
 *   however wide it has become, so a thread a third of a pixel across is a third as bright, and never flickers.
 * - cloth, as one sheet. At every point it works out how high the warp and the weft stand there, from which is over
 *   and which under in the cells around, and shows the higher: a real crossing, lit by its own slopes. Far off, where a
 *   cell is less than a few pixels, it turns into the average of itself.
 * - the machine, as plain lit solids.
 */

const HEAD = `#version 300 es
precision highp float;
precision highp int;
`

const COMMON = `
uniform mat4 uView;
uniform mat4 uProj;
uniform mat4 uLight;
uniform vec4 uWallMap;   // the wall's shadow picture: its middle, and half its size, on the wall
uniform vec3 uSun;       // towards the light
uniform vec3 uKey;
uniform vec3 uFill;
uniform vec3 uFloor;
uniform vec3 uWall;
uniform float uWallZ;
uniform vec3 uEye;
uniform float uFog;
uniform float uTexel;    // the light's picture: one texel, in units
`

const LIT = `
uniform highp sampler2DShadow uShadow;
uniform vec4 uPool;
float lightAt(vec3 p, vec3 n) {
  vec3 q = p + n * uTexel * 1.6 + uSun * uTexel * 1.2;
  vec4 c = uLight * vec4(q, 1.0);
  vec3 s = c.xyz * 0.5 + 0.5;
  if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0) return 1.0;
  float d = 1.4 / 2048.0;
  float sum = texture(uShadow, vec3(s.xy, s.z)) * 2.0;
  sum += texture(uShadow, vec3(s.xy + vec2(d, d * 0.4), s.z));
  sum += texture(uShadow, vec3(s.xy + vec2(-d, -d * 0.4), s.z));
  sum += texture(uShadow, vec3(s.xy + vec2(-d * 0.4, d), s.z));
  sum += texture(uShadow, vec3(s.xy + vec2(d * 0.4, -d), s.z));
  return sum / 6.0;
}
vec3 wallAt(vec2 p) {
  vec2 d = (p - uPool.xy) / uPool.z;
  float pool = exp(-dot(d, d));
  return uWall * (uPool.w + (1.0 - uPool.w) * pool);
}
vec3 ambient(vec3 n) { return mix(uFloor, uFill, 0.5 + 0.5 * n.y); }
vec3 away(vec3 c, vec3 p, vec3 wall) {
  float f = clamp((3.2 - p.z) / 6.4, 0.0, 1.0);
  return mix(c, wall, f * f * (3.0 - 2.0 * f) * uFog);
}
vec4 seen(vec3 c, float a) {
  // A soft shoulder, by the brightest of the three, so no dye changes hue as it brightens.
  float m = max(c.r, max(c.g, c.b));
  if (m > 0.55) c *= (0.55 + 0.45 * (1.0 - exp(-(m - 0.55) / 0.45))) / m;
  vec3 s = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  return vec4(clamp(s, 0.0, 1.0) * a, a);
}
`

/** Where a point falls on the wall, along the light, in the wall picture's own square. */
const ON_WALL = `
vec4 onWall(vec3 p) {
  float s = (p.z - uWallZ) / uSun.z;
  vec2 q = p.xy - uSun.xy * s;
  return vec4((q - uWallMap.xy) / uWallMap.zw, 0.0, 1.0);
}
`

/** The loom opening from a tube to a sheet, as \`machine.ts\` has it (\`place\`). */
const PLACE = `
uniform float uYaw;
uniform float uOpen;
const float R = 3.2;
const float STEP = 0.021816615649929;
vec3 place(float s, float y, float o, out vec3 n) {
  if (uOpen <= 0.0) {
    float a = s * STEP + uYaw;
    n = vec3(sin(a), 0.0, cos(a));
    return vec3((R + o) * sin(a), y, (R + o) * cos(a));
  }
  float u = (s - 144.0) * R * STEP;
  float k = (1.0 - uOpen) / R;
  if (k < 1e-4) { n = vec3(0.0, 0.0, 1.0); return vec3(u, y, R + o); }
  float a = u * k;
  n = vec3(sin(a), 0.0, cos(a));
  return vec3(sin(a) * (1.0 / k + o), y, R - (1.0 - cos(a)) / k + o * cos(a));
}
`

/* -------------------------------------------------------------------- the wall */

export const wallVS = `${HEAD}
in vec2 aAt;
out vec2 vAt;
void main() { vAt = aAt; gl_Position = vec4(aAt, 0.9999, 1.0); }`

export const wallFS = `${HEAD}${COMMON}${LIT}
uniform mat4 uBack;      // from the frame to the world
uniform sampler2D uCast;
uniform float uCastDepth;
in vec2 vAt;
out vec4 o;
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec4 q = uBack * vec4(vAt, 1.0, 1.0);
  vec3 ray = normalize(q.xyz / q.w - uEye);
  float s = (uWallZ - uEye.z) / min(ray.z, -1e-4);
  vec2 p = (uEye + ray * s).xy;
  vec2 c = (p - uWallMap.xy) / uWallMap.zw * 0.5 + 0.5;
  float shade = all(greaterThan(c, vec2(0.0))) && all(lessThan(c, vec2(1.0))) ? texture(uCast, c).r : 0.0;
  vec3 col = wallAt(p) * (1.0 - uCastDepth * shade);
  o = seen(col, 1.0);
  // Half a level of ordered dither, so a slow ramp in the dark has no bands.
  o.rgb += (grain(gl_FragCoord.xy) - 0.5) / 255.0;
}`

export const blurFS = `${HEAD}
uniform sampler2D uFrom;
uniform vec2 uBy;
in vec2 vAt;
out vec4 o;
void main() {
  vec2 c = vAt * 0.5 + 0.5;
  float sum = 0.0, w = 0.0;
  for (int i = -8; i <= 8; i++) {
    float k = exp(-float(i * i) / 26.0);
    sum += texture(uFrom, c + uBy * float(i)).r * k;
    w += k;
  }
  o = vec4(sum / w);
}`

/* ------------------------------------------------------------------- the solids */

/** An instance is three rows of a transform and a colour; \`bent\` solids are laid along the warp instead. */
export const solidVS = (kind: 'seen' | 'light' | 'wall', bent = false): string => `${HEAD}${COMMON}${ON_WALL}${bent ? PLACE : ''}
in vec3 aPos;
in vec3 aNormal;
${bent ? 'uniform vec4 uTint; uniform float uUp;' : 'in vec4 iX; in vec4 iY; in vec4 iZ; in vec4 iTint;'}
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
void main() {
${bent
    ? `  vec3 n;
  vPos = place(aPos.x, aPos.y + uUp, aPos.z, n);
  vNormal = n * aNormal.z + vec3(0.0, 1.0, 0.0) * aNormal.y + vec3(n.z, 0.0, -n.x) * aNormal.x;
  vTint = uTint;`
    : `  vec4 p = vec4(aPos, 1.0);
  vPos = vec3(dot(iX, p), dot(iY, p), dot(iZ, p));
  vNormal = vec3(dot(iX.xyz, aNormal), dot(iY.xyz, aNormal), dot(iZ.xyz, aNormal));
  vTint = iTint;`}
  gl_Position = ${kind === 'seen' ? 'uProj * uView * vec4(vPos, 1.0)' : kind === 'light' ? 'uLight * vec4(vPos, 1.0)' : 'onWall(vPos)'};
}`

export const solidFS = `${HEAD}${COMMON}${LIT}
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
out vec4 o;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vPos);
  if (dot(n, v) < 0.0) n = -n;
  float lit = lightAt(vPos, n);
  float d = max(0.0, dot(n, uSun));
  vec3 h = normalize(uSun + v);
  float gloss = vTint.a;
  float spec = pow(max(0.0, dot(n, h)), 14.0 + 50.0 * gloss) * (0.05 + 0.5 * gloss);
  float rim = pow(1.0 - max(0.0, dot(n, v)), 4.0);
  vec3 c = vTint.rgb * (ambient(n) + uKey * d * lit) + uKey * spec * lit + uFill * rim * 0.10;
  o = seen(away(c, vPos, wallAt(vPos.xy)), 1.0);
}`

export const depthFS = `${HEAD}
void main() {}`

export const solidWallFS = `${HEAD}
out vec4 o;
void main() { o = vec4(1.0); }`

/* ------------------------------------------------------------------- the thread */

export const threadVS = (kind: 'seen' | 'light' | 'wall'): string => `${HEAD}${COMMON}${ON_WALL}
uniform vec2 uFrame;     // the canvas, in pixels
uniform float uFocal;    // pixels to a unit, a unit away
uniform vec2 uLens;      // the focus, and how open
in vec2 aAt;             // along (0, 1) and across (-1, 1)
in vec4 iA;              // one end, and its thickness
in vec4 iB;
in vec4 iTint;
in vec4 iMore;           // how far it swings at each end, its shine, where it is along its thread
out vec3 vPos;
out vec3 vAlong;
out vec4 vTint;
out float vAcross;       // pixels from the middle
flat out float vHalf;
out float vSwing;
flat out float vSoft;
flat out float vThin;
flat out float vShine;
out float vRun;
void main() {
  vec3 p = mix(iA.xyz, iB.xyz, aAt.x);
  vPos = p;
  vAlong = normalize(iB.xyz - iA.xyz + vec3(0.0, 1e-6, 0.0));
  vTint = iTint;
  vShine = iMore.z;
  vRun = iMore.w + aAt.x * distance(iA.xyz, iB.xyz);
  float r = mix(iA.w, iB.w, aAt.x);
  float swing = mix(iMore.x, iMore.y, aAt.x);
${kind === 'seen'
    ? `  mat4 m = uProj * uView;
  vec4 a = m * vec4(iA.xyz, 1.0);
  vec4 b = m * vec4(iB.xyz, 1.0);
  vec4 c = mix(a, b, aAt.x);
  float near = 0.05;
  vec2 pa = a.xy / max(a.w, near), pb = b.xy / max(b.w, near);
  float px = uFocal / max(c.w, near);
  float blur = uLens.y * abs(1.0 / max(c.w, near) - 1.0 / uLens.x) * uFocal;
  vec2 scale = uFrame * 0.5;`
    : `  vec4 a = ${kind === 'light' ? 'uLight * vec4(iA.xyz, 1.0)' : 'onWall(iA.xyz)'};
  vec4 b = ${kind === 'light' ? 'uLight * vec4(iB.xyz, 1.0)' : 'onWall(iB.xyz)'};
  vec4 c = mix(a, b, aAt.x);
  vec2 pa = a.xy, pb = b.xy;
  float px = ${kind === 'light' ? '1.0 / uTexel' : 'uFrame.x * 0.5 / uWallMap.z'};
  float blur = 0.0;
  vec2 scale = uFrame * 0.5;`}
  vec2 d = (pb - pa) * scale;
  d = length(d) > 1e-3 ? normalize(d) : vec2(0.0, 1.0);
  vec2 side = vec2(-d.y, d.x);
  float real = max(r * px, 1e-4);
  float half_ = max(real + blur, 0.62);
  vThin = min(1.0, real / half_);
  vHalf = half_;
  vSwing = swing * px;
  vSoft = blur;
  float reach = max(half_, vSwing + half_) + 1.0;
  vAcross = aAt.y * reach;
  c.xy += side * vAcross / scale * c.w;
  gl_Position = c;
}`

const SPREAD = `
in vec4 vTint;
in float vAcross;
flat in float vHalf;
in float vSwing;
flat in float vSoft;
flat in float vThin;
float spread() {
  float x = abs(vAcross);
  float still = clamp(vHalf + 0.5 - x, 0.0, 1.0);
  float round_ = max(0.0, 1.0 - (x * x) / (vHalf * vHalf)) * 1.4;
  still = mix(still, min(1.0, round_), clamp(vSoft / vHalf, 0.0, 1.0)) * vThin;
  if (vSwing < 0.2) return still;
  // A string's swing: it is longest at the turns.
  float real = vHalf * vThin;
  float e = vSwing * vSwing - x * x;
  float edge = vSwing * (0.10 * vSwing + 0.9 * vHalf);
  float swung = min(1.0, 2.0 * real / (3.14159 * sqrt(max(e, edge)))) * (1.0 - smoothstep(vSwing - 0.4, vSwing + vHalf + 0.6, x));
  return mix(still, swung, smoothstep(0.2, 1.4, vSwing));
}
`

export const threadFS = `${HEAD}${COMMON}${LIT}${SPREAD}
in vec3 vPos;
in vec3 vAlong;
flat in float vShine;
in float vRun;
out vec4 o;
void main() {
  float a = spread() * vTint.a;
  if (a < 0.002) discard;
  vec3 v = normalize(uEye - vPos);
  vec3 side = normalize(cross(vAlong, v));
  vec3 face = normalize(cross(side, vAlong));
  float w = clamp(vAcross / max(vHalf, 0.001), -1.0, 1.0) * (1.0 - smoothstep(0.2, 1.4, vSwing));
  // Which way the picture's across is, on the thread's own side of it.
  float hand = sign(dot(cross(vAlong, side), v) + 1e-6);
  vec3 n = normalize(side * w * -hand * 0.92 + face * sqrt(max(0.0, 1.0 - w * w * 0.85)));
  float lit = lightAt(vPos, n);
  float along = dot(vAlong, uSun);
  float d = max(0.0, dot(n, uSun)) * 0.72 + 0.28 * sqrt(max(0.0, 1.0 - along * along));
  vec3 c = vTint.rgb;
  // Two plies, twisted, where the thread is wide enough to see them.
  float px = vHalf;
  float ply = sin(vRun * 130.0 + asin(clamp(w, -0.98, 0.98)) * 1.1);
  float near_ = smoothstep(2.2, 5.0, px) * (1.0 - smoothstep(0.5, 2.0, vSoft)) * (1.0 - smoothstep(0.2, 1.4, vSwing));
  c *= 1.0 - near_ * (0.17 - 0.17 * ply);
  vec3 light = ambient(n) + uKey * d * lit;
  vec3 col = c * light * (1.0 + vShine);
  o = seen(away(col, vPos, wallAt(vPos.xy)), a);
}`

export const threadWallFS = `${HEAD}${SPREAD}
out vec4 o;
void main() { o = vec4(spread() * vTint.a); }`

export const threadDepthFS = `${HEAD}
in float vAcross;
flat in float vHalf;
void main() { if (abs(vAcross) > vHalf) discard; }`

/* -------------------------------------------------------------------- the cloth */

export const clothVS = (kind: 'seen' | 'light' | 'wall'): string => `${HEAD}${COMMON}${ON_WALL}${PLACE}
uniform float uTop;      // the fell's height
uniform float uDeep;     // how far down the cloth goes from it, in rows as they lie
uniform float uRow;
uniform vec3 uStir;      // how far the sheet billows, how deep it folds, and when
in vec2 aAt;
out vec3 vPos;
out vec3 vNormal;
out vec2 vCell;
void main() {
  float down = aAt.y * uDeep;
  vec3 n;
  float s = aAt.x * 288.0;
  float y = uTop - down * uRow;
  vec3 p = place(s, y, 0.0, n);
  if (uStir.x > 0.0) {
    // The sheet's billow as it opens, and the folds it hangs in after (\`machine.ts\`, \`stirred\`, is the same sum).
    float u = (s - 144.0) * R * STEP, w = down * uRow;
    float hang = smoothstep(0.0, 7.0, w);
    float a = u * 0.51 - w * 0.42 + uStir.z * 2.1, b = u * 0.24 + w * 0.61 - uStir.z * 1.6;
    float c = u * 1.31 + 0.6 + sin(w * 0.21) * 0.5, d = u * 2.17 + 2.0 - w * 0.06;
    p += n * hang * (uStir.x * (sin(a) * 0.6 + sin(b) * 0.4) + uStir.y * (sin(c) * 0.6 + sin(d) * 0.4));
    float dx = hang * (uStir.x * (cos(a) * 0.306 + cos(b) * 0.096) + uStir.y * (cos(c) * 0.786 + cos(d) * 0.868));
    float dy = uStir.x * hang * (cos(a) * 0.252 - cos(b) * 0.244);
    n = normalize(n - vec3(n.z, 0.0, -n.x) * dx + vec3(0.0, 1.0, 0.0) * -dy);
  }
  vPos = p;
  vNormal = n;
  vCell = vec2(s, down);
  gl_Position = ${kind === 'seen' ? 'uProj * uView * vec4(p, 1.0)' : kind === 'light' ? 'uLight * vec4(p, 1.0)' : 'onWall(p)'};
}`

export const clothFS = `${HEAD}${COMMON}${LIT}
uniform float uWoven;
uniform highp sampler2D uIds;
uniform highp sampler2D uWarp;
uniform highp sampler2D uFar;
uniform vec3 uDyes[6];
uniform vec2 uGrid;
in vec3 vPos;
in vec3 vNormal;
in vec2 vCell;
out vec4 o;
int idAt(int c, int r) {
  int n = int(uGrid.x);
  c = ((c % n) + n) % n;
  if (r < 0 || r >= int(uGrid.y)) return 0;
  return int(texelFetch(uIds, ivec2(c, r), 0).r * 255.0 + 0.5);
}
// Up where the weft is on top, down where the warp is.
// Dyed weft is beaten close and covers the warp, as in a tapestry, so its crossings only swell and sink; the ground is
// a plain weave, half warp and half weft.
float over(int id, int c, int r) { bool top = ((c + r) & 1) == 0; return id > 0 ? (top ? 1.0 : 0.05) : (top ? 1.0 : -1.0); }
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i.x + i.y * 57.0), b = hash(i.x + 1.0 + i.y * 57.0), c = hash(i.x + (i.y + 1.0) * 57.0), d = hash(i.x + 1.0 + (i.y + 1.0) * 57.0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
  // From how far down it lies to which row it is: the rows at the fell stand apart, and close as others follow.
  float down = vCell.y;
  float d = down;
  for (int i = 0; i < 4; i++) d -= (d + 3.0 * (1.0 - exp(-d / 3.2)) - down) / (1.0 + 0.9375 * exp(-d / 3.2));
  float apart = 1.0 + 0.9375 * exp(-d / 3.2);
  float q = uWoven - d;
  vec2 fw = max(fwidth(vCell), vec2(1e-5));
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 N = normalize(vNormal);
  vec3 v = normalize(uEye - vPos);
  bool inside = dot(N, v) < 0.0;
  if (inside) N = -N;
  vec3 T = normalize(cross(up, N));
  vec3 B = cross(N, T);

  int c = int(floor(vCell.x)), r = int(floor(q));
  float x = fract(vCell.x) - 0.5, y = (fract(q) - 0.5) * apart;
  // Spun by hand: no thread is quite even, or quite straight.
  float slub = noise(vec2(vCell.x * 0.35, float(r) * 7.3)), slubby = noise(vec2(float(c) * 5.1, q * 0.22));
  float fine = 1.0 - smoothstep(0.18, 0.58, max(fw.x, fw.y));

  vec3 far = texture(uFar, vec2(vCell.x / uGrid.x, q / uGrid.y)).rgb;
  vec3 col = far * 0.93;
  vec3 n = N;
  float ao = 0.94;

  if (fine > 0.0) {
    int id = idAt(c, r);
    float here = over(id, c, r);
    int cx = c + (x > 0.0 ? 1 : -1), ry = r + (y > 0.0 ? 1 : -1);
    float beside = over(idAt(cx, r), cx, r), above = over(idAt(c, ry), c, ry);
    float ex = 0.5 - 0.5 * cos(3.14159 * abs(x)), ey = 0.5 - 0.5 * cos(3.14159 * min(abs(y), 1.0));
    const float A = 0.30;
    float weft = -9.0, warp = -9.0;
    float yy = (y + (slub - 0.5) * 0.12) * 2.0 / (0.90 + 0.14 * slub), xx = (x + (slubby - 0.5) * 0.14) * 2.0 / (0.78 + 0.16 * slubby);
    if (abs(yy) < 1.0) weft = A * mix(here, beside, ex) + 0.5 * sqrt(1.0 - yy * yy);
    if (abs(xx) < 1.0) warp = -A * mix(here, above, ey) + 0.42 * sqrt(1.0 - xx * xx);
    float top = max(weft, warp);
    if (top < -5.0) { if (fine > 0.6) discard; top = -0.6; }
    vec3 shade;
    vec2 slope;
    float run, across, ply;
    if (weft >= warp) {
      shade = id > 0 ? uDyes[id] : uDyes[0];
      shade *= 0.86 + 0.16 * hash(float(r) + 3.0) + 0.14 * slub;
      // Beaten close, it sinks a little over every other thread, and the cloth is ribbed by it.
      if (id > 0) shade *= mix(0.62, 1.12, smoothstep(0.1, 0.95, mix(here, beside, ex)));
      slope = vec2(A * (beside - here) * 0.5 * 3.14159 * sin(3.14159 * abs(x)) * sign(x), -0.5 * yy * 2.04 / sqrt(max(0.04, 1.0 - yy * yy)));
      run = vCell.x; across = yy;
      ply = 1.0;
    } else {
      shade = texelFetch(uWarp, ivec2(((c % 288) + 288) % 288, 0), 0).rgb * (0.90 + 0.14 * slubby);
      slope = vec2(-0.42 * xx * 2.2 / sqrt(max(0.04, 1.0 - xx * xx)), -A * (above - here) * 0.5 * 3.14159 * sin(3.14159 * min(abs(y), 1.0)) * sign(y) * 1.5);
      run = q * 0.65; across = xx;
      ply = -1.0;
    }
    float close_ = 1.0 - smoothstep(0.03, 0.12, max(fw.x, fw.y));
    // Its two plies, and the fibres in them.
    float twist = run * 11.0 + across * 2.6 * ply;
    shade *= 1.0 - close_ * ((id > 0 ? 0.42 : 0.26) * (0.5 - 0.5 * sin(twist)) + 0.12 * noise(vec2(twist * 3.1, run * 2.0 + across * 9.0)));
    vec3 m = normalize(N + (-T * slope.x - B * slope.y) * -0.62 * vec3(-1.0));
    n = normalize(mix(N, m, fine));
    ao = mix(ao, 0.26 + 0.76 * smoothstep(-0.45, 0.66, top), fine);
    col = mix(col, shade, fine);
  }
  if (inside) { col *= 0.62; ao *= 0.8; }
  float lit = lightAt(vPos, N);
  float dif = max(0.0, dot(n, uSun)) * smoothstep(-0.12, 0.18, dot(N, uSun));
  vec3 h = normalize(uSun + v);
  float sheen = pow(max(0.0, dot(n, h)), 18.0) * 0.02 * fine;
  vec3 c3 = col * (ambient(n) * ao + uKey * dif * lit * mix(1.0, ao, 0.55)) + uKey * sheen * lit;
  o = seen(away(c3, vPos, wallAt(vPos.xy)), 1.0);
}`
