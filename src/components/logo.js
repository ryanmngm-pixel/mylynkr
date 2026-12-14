/*
  The MyLynkr logo: a big soft form (home) and a small one (you) melted
  together. Drawn as real 3D by a small WebGL shader: two ellipsoids joined
  with a smooth union, lit like matte white vinyl under a blue sky.
  `gap` pulls the two halves apart.
*/

const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec3 uView;   // centre x, centre y, half height, in world units
uniform float uGap;
uniform mat3 uRot;    // world to object
uniform float uShadow;

const vec3 LIGHT = vec3(-0.53, 0.75, 0.40);

float ellipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
vec3 home() { return vec3(-0.52 - 0.25 * uGap, -0.06, 0.0); }
vec3 you() { return vec3(0.86 + 0.75 * uGap, 0.14, 0.0); }
float map(vec3 p) {
  float a = ellipsoid(p - home(), vec3(1.0, 1.0, 0.74));
  float b = ellipsoid(p - you(), vec3(0.77, 0.77, 0.58));
  return smin(a, b, 0.55);
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0012, -0.0012);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}
float occlusion(vec3 p, vec3 n) {
  float o = 0.0;
  float s = 1.0;
  for (int i = 0; i < 6; i++) {
    float h = 0.02 + 0.11 * float(i);
    o += (h - map(p + h * n)) * s;
    s *= 0.8;
  }
  return clamp(1.0 - 1.35 * o, 0.0, 1.0);
}
float softShadow(vec3 ro, vec3 rd) {
  float res = 1.0;
  float t = 0.04;
  for (int i = 0; i < 32; i++) {
    float h = map(ro + rd * t);
    res = min(res, 3.0 * h / t);
    t += clamp(h, 0.03, 0.25);
    if (res < 0.002 || t > 5.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * uRes.y);
  float pix = 2.0 * uView.z / uRes.y;
  float el = 0.2; // the camera looks a little down
  vec3 fwd = vec3(0.0, -sin(el), -cos(el));
  vec3 up = vec3(0.0, cos(el), -sin(el));
  vec3 ro = vec3(uView.x + uv.x * uView.z, 0.0, 0.0) + up * (uView.y + uv.y * uView.z) - fwd * 6.0;
  vec3 L = normalize(LIGHT);

  // March in object space, only inside a sphere around both halves.
  vec3 o = uRot * ro;
  vec3 d = uRot * fwd;
  vec3 mid = 0.5 * (home() + you());
  float rb = 0.5 * length(you() - home()) + 1.1;
  vec3 oc = o - mid;
  float b = dot(oc, d);
  float h = b * b - dot(oc, oc) + rb * rb;
  float cover = 0.0;
  vec3 col = vec3(0.0);
  if (h > 0.0) {
    float t = -b - sqrt(h);
    float tEnd = -b + sqrt(h);
    float best = 1e9;
    float tBest = t;
    for (int i = 0; i < 110; i++) {
      float dist = map(o + d * t);
      if (dist < best) { best = dist; tBest = t; }
      if (dist < 0.0003 || t > tEnd) break;
      t += dist * 0.9;
    }
    cover = clamp(1.0 - best / pix, 0.0, 1.0);
    if (cover > 0.0) {
      vec3 p = o + d * tBest;
      vec3 no = normalAt(p);
      vec3 n = no * uRot;          // back to world space
      vec3 v = -fwd;
      float ao = occlusion(p, no);
      float key = clamp((dot(n, L) + 0.25) / 1.25, 0.0, 1.0);
      float sky = 0.5 + 0.5 * n.y;
      vec3 ambient = mix(vec3(0.34, 0.42, 0.86), vec3(0.98, 0.99, 1.0), sky);
      float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0);
      float nh = clamp(dot(n, normalize(L + v)), 0.0, 1.0);
      float sheen = pow(nh, 18.0) * 0.14 + pow(nh, 90.0) * 0.22; // broad satin sheen plus a soft hot spot
      vec3 white = vec3(0.84, 0.855, 0.915);
      col = white * (0.78 * key * vec3(1.0, 0.985, 0.965) + 0.5 * ambient * ao);
      col += sheen * ao;
      col += 0.22 * fres * vec3(0.78, 0.84, 1.0) * ao;
      col *= mix(vec3(0.5, 0.58, 0.98), vec3(1.0), ao); // blue in the crease, like white vinyl outdoors
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; // dither: no banding in the near-whites
    }
  }

  // A soft shadow on an invisible floor.
  float shade = 0.0;
  if (uShadow > 0.5 && cover < 1.0) {
    float tg = (-1.24 - ro.y) / fwd.y;
    vec3 g = uRot * (ro + fwd * tg);
    float dg = map(g);
    if (dg < 1.2) {
      float contact = 1.0 - smoothstep(0.0, 0.75, dg);
      float thrown = 1.0 - softShadow(g, uRot * L);
      shade = 0.7 * contact * contact + 0.3 * thrown * (1.0 - smoothstep(0.1, 1.2, dg));
    }
  }
  vec3 shadowCol = vec3(0.16, 0.24, 0.6);
  float a = cover + 0.5 * shade * (1.0 - cover);
  gl_FragColor = vec4(col * cover + shadowCol * 0.5 * shade * (1.0 - cover), a);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

// World-to-object rotation, column-major for WebGL.
function rotation(yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return new Float32Array([cy, sp * sy, cp * sy, 0, cp, -sp, -sy, sp * cy, cp * cy]);
}

/* Sets up a canvas to draw the logo; returns null when WebGL is missing. */
export function createLogo(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);
  const u = { res: at("uRes"), view: at("uView"), gap: at("uGap"), rot: at("uRot"), shadow: at("uShadow") };

  return function draw({ view, gap = 0, yaw = 0, pitch = 0, shadow = true }) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform3f(u.view, view.x, view.y, view.half);
    gl.uniform1f(u.gap, gap);
    gl.uniformMatrix3fv(u.rot, false, rotation(yaw, pitch));
    gl.uniform1f(u.shadow, shadow ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

const images = new Map();
let still; // one hidden canvas draws every still picture of the logo

/*
  A still picture of the logo, as an image URL. width: CSS pixels (drawn at 2x).
  span: how much of the world fits across, so pictures with the same span share a scale.
*/
export function logoImage({ gap = 0, width = 320, aspect = 1.4, span = 3.7, shadow = true } = {}) {
  const key = [gap, width, aspect, span, shadow].join();
  if (images.has(key)) return images.get(key);
  if (still === undefined) {
    const canvas = document.createElement("canvas");
    const draw = createLogo(canvas);
    still = draw && { canvas, draw };
  }
  // shortcut: without WebGL the flat favicon stands in; fine for the rare old browser.
  if (!still) return "/favicon.svg";
  still.canvas.width = Math.round(width * 2);
  still.canvas.height = Math.round((width * 2) / aspect);
  const half = span / aspect / 2;
  still.draw({ gap, shadow, view: { x: 0.055 + 0.25 * gap, y: shadow ? -0.32 : 0.0, half } });
  const url = still.canvas.toDataURL("image/png");
  images.set(key, url);
  return url;
}
