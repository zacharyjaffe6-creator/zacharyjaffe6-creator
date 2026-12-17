const bigRes = () => Math.min(devicePixelRatio || 1, 0.85)

// The hero's white page with a blob-shaped window in it.
// Metaballs are summed in a fragment shader: outside the shape the page is white; towards the edge it
// shades softly into black and then opens onto the scene behind (the vial and its media cards).
// uZoom pushes the blob towards the viewer, uWarp bulges its middle like a lens while it does.
// Near the pointer the edge breaks into grain.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec3 uBalls[12];
uniform vec2 uCenter;
uniform float uZoom;
uniform float uWarp;
uniform float uCover;
uniform vec2 uMouse;
uniform float uGrain;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float field(vec2 p) {
  float f = 0.0;
  for (int i = 0; i < 12; i++) {
    vec3 b = uBalls[i];
    vec2 d = p - b.xy;
    f += b.z * b.z / (dot(d, d) + 1.0);
  }
  return f;
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  p.y = uRes.y - p.y;

  // coming closer: the middle grows faster than the rim, and the surface ripples a little
  vec2 d = p - uCenter;
  float R = length(uRes) * 0.5;
  float r2 = dot(d, d) / (R * R);
  float lens = 1.0 + uWarp * exp(-r2 * 1.6);
  d += uWarp * R * 0.035 * vec2(sin(p.y / R * 5.0 + uTime * 0.7), cos(p.x / R * 4.0 - uTime * 0.6));
  vec2 q = uCenter + d / (uZoom * lens);

  // grain: near the pointer the edge scatters like dust
  float md = length(p - uMouse);
  float near = exp(-md * md / (150.0 * 150.0)) * uGrain;
  q += (vec2(hash(p + uTime), hash(p * 1.37 - uTime)) - 0.5) * 46.0 * near;

  float f = field(q);
  float e = f - 1.0;
  // soft shaded rim: white page -> grey -> black -> open window
  float shade = smoothstep(-0.07, 0.03, e);
  float open = smoothstep(0.0, 0.16, e);
  vec3 col = mix(vec3(0.9647, 0.9529, 0.9333), vec3(0.07, 0.06, 0.055), shade);
  float a = (1.0 - open) * uCover;
  gl_FragColor = vec4(col * a, a);
}
`

type Ball = [number, number, number]
export type BlobFrame = {
  balls: Ball[]
  time: number
  zoom: number
  warp?: number
  cover?: number
  mouse: [number, number]
  grain: number
  center: [number, number]
}

export class BlobField {
  declare canvas: HTMLCanvasElement
  declare gl: WebGLRenderingContext
  declare prog: WebGLProgram
  declare u: Record<string, WebGLUniformLocation | null>
  declare balls: Float32Array
  declare size?: { w: number; h: number; dpr: number }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const gl = (this.gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }) as WebGLRenderingContext)
    if (!gl) throw new Error('no webgl')
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) as string)
      return s
    }
    const prog = (this.prog = gl.createProgram())
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    this.u = {}
    ;['uRes', 'uDpr', 'uTime', 'uBalls', 'uCenter', 'uZoom', 'uWarp', 'uCover', 'uMouse', 'uGrain'].forEach((n) => (this.u[n] = gl.getUniformLocation(prog, n)))
    this.balls = new Float32Array(36)
    this.resize()
  }

  resize() {
    const dpr = bigRes()
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    if (!w || !h) return
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    this.size = { w, h, dpr }
  }

  // balls: array of [x, y, r] in css px
  render({ balls, time, zoom, warp = 0, cover = 1, mouse, grain, center }: BlobFrame) {
    const { gl, u } = this
    if (!this.size) return
    for (let i = 0; i < 12; i++) {
      const b: Ball = balls[i] || [-9999, -9999, 0]
      this.balls[i * 3] = b[0]
      this.balls[i * 3 + 1] = b[1]
      this.balls[i * 3 + 2] = b[2]
    }
    gl.uniform2f(u.uRes, this.size.w, this.size.h)
    gl.uniform1f(u.uDpr, this.size.dpr)
    gl.uniform1f(u.uTime, time % 100)
    gl.uniform3fv(u.uBalls, this.balls)
    gl.uniform2f(u.uCenter, center[0], center[1])
    gl.uniform1f(u.uZoom, zoom)
    gl.uniform1f(u.uWarp, warp)
    gl.uniform1f(u.uCover, cover)
    gl.uniform2f(u.uMouse, mouse[0], mouse[1])
    gl.uniform1f(u.uGrain, grain)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
