import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { LOGO_PATH } from "./logo";
import type { PointerN } from "./workSphere";

// The glass 3D logo of the first screen.
// Geometry: the SVG outline extruded with rounded bevels.
// Material: a custom glass shader:
//  • refraction with dispersion: the spectrum is split into 8 wavelengths, each with its
//    own index of refraction → rainbow edges on the highlights;
//  • Fresnel reflection (Schlick);
//  • a studio environment (dark dome + bright softboxes) baked once into a cube map:
//    that is what gives the glass its contrast on a light background.
// No shadow. The logo is drawn in its own pass over the scene.

const vert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const frag = /* glsl */ `
  uniform samplerCube uEnv;
  uniform float uIor;
  uniform float uDispersion;
  uniform float uOpacity;
  uniform float uBack;      // 1 = the back (inner) faces pass
  uniform float uRough;     // roughness: blur of reflections / refractions (cube map mip level)
  uniform float uSpread;    // artistic spread of the channels along the face's slope (chromatic aberration)
  varying vec3 vN;
  varying vec3 vW;

  // RGB weights for wavelength t ∈ [0, 1] (0 = red, 1 = violet)
  vec3 spectral(float t) {
    vec3 c = vec3(
      smoothstep(0.55, 0.0, t) + 0.35 * smoothstep(0.75, 1.0, t),
      1.0 - abs(t - 0.45) * 2.4,
      smoothstep(0.45, 1.0, t)
    );
    return max(c, 0.0);
  }

  void main() {
    vec3 V = normalize(vW - cameraPosition);
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;

    // dispersion: 8 wavelengths
    const int S = 8;
    vec3 acc = vec3(0.0);
    vec3 wsum = vec3(0.0);
    for (int i = 0; i < S; i++) {
      float t = float(i) / float(S - 1);
      float ior = uIor + (t - 0.5) * uDispersion;
      // refraction on entry: each wavelength bends at its own angle → rainbow spread.
      // (leaving through a parallel back face would cancel the dispersion, so we take the entry)
      vec3 r = refract(V, N, 1.0 / ior);
      // the channels part along the surface's slope (as in a lens)
      r += vec3(N.xy, 0.0) * (t - 0.5) * uSpread;
      vec3 s = textureLod(uEnv, normalize(r), uRough * 3.5).rgb;
      vec3 w = spectral(t);
      acc += s * w;
      wsum += w;
    }
    vec3 refr = acc / max(wsum, vec3(1e-3));

    // reflection and Fresnel
    vec3 R = reflect(V, N);
    vec3 refl = textureLod(uEnv, R, uRough * 6.0).rgb;
    float cosT = clamp(dot(-V, N), 0.0, 1.0);
    float F = 0.04 + 0.96 * pow(1.0 - cosT, 5.0);

    // a slight cool tint of the glass body
    vec3 tint = vec3(0.95, 0.975, 1.0);
    // a thin reflective coat: the softbox highlights glide over the front face
    float coat = F + 0.14;
    vec3 col = mix(refr * tint, refl, clamp(coat, 0.0, 1.0));

    // opacity: the front face is almost clear (the background shows), edges and bevels
    // dense; bright highlights always show
    float edge = pow(1.0 - cosT, 1.4);
    float hi = clamp(dot(refl, vec3(0.333)) - 0.6, 0.0, 1.0) * coat * 1.4;
    float a = clamp(0.03 + 0.97 * pow(edge, 0.8) + hi, 0.0, 1.0) /* SN : faces limpides, bords francs */;
    if (uBack > 0.5) a *= 0.3;   // inner faces softer
    gl_FragColor = vec4(col, a * uOpacity);
    #include <colorspace_fragment>
  }
`;

function buildStudioEnv(renderer: THREE.WebGLRenderer) {
  // studio: a dark gradient dome + a few glowing softboxes
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `varying vec3 p; void main(){
        float h = normalize(p).y;
        vec3 top = vec3(0.34, 0.33, 0.34), mid = vec3(0.02, 0.018, 0.02), bot = vec3(0.12, 0.1, 0.09);
        vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.9, h)) : mix(mid, bot, smoothstep(0.0, -0.8, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
    }),
  );
  scene.add(dome);
  const box = (w: number, h: number, x: number, y: number, z: number, intensity: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(intensity, intensity, intensity), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  // key light top-left, rim strips at the sides, a low fill
  box(30, 6, -18, 26, 14, 4.0);
  box(4, 40, 34, 4, -6, 3.2);
  box(4, 40, -34, 0, -10, 2.6);
  box(40, 2.5, 0, -22, 30, 2.4);
  box(10, 10, 10, 14, 40, 3.0);
  box(2.5, 30, 22, -4, 36, 4.0);
  // strips BEHIND the logo: seen through the glass, their edges make the rainbow
  box(2.2, 44, -11, 0, -40, 3.6);
  box(1.6, 44, 6, 0, -40, 3.0);
  box(36, 2.2, 0, 10, -40, 2.6);
  box(1.2, 44, 17, 0, -38, 2.2);

  const rt = new THREE.WebGLCubeRenderTarget(512, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  const cam = new THREE.CubeCamera(0.1, 100, rt);
  // the engine renders with autoClear off; clear every face of the bake explicitly
  const autoClear = renderer.autoClear;
  renderer.autoClear = true;
  cam.update(renderer, scene);
  renderer.autoClear = autoClear;
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return rt;
}

export class GlassLogo {
  readonly scene = new THREE.Scene();
  readonly pivot = new THREE.Group();
  private readonly envRT: THREE.WebGLCubeRenderTarget;
  private readonly geometry: THREE.ExtrudeGeometry;
  private readonly material: THREE.ShaderMaterial;
  private readonly backMaterial: THREE.ShaderMaterial;
  private readonly mesh: THREE.Mesh;
  private t = 0;
  private readonly tilt = new THREE.Vector2();
  private heroSize = 300;
  private readonly from = new THREE.Vector2();
  private readonly to = new THREE.Vector2();
  private toSize = 38;

  constructor(renderer: THREE.WebGLRenderer) {
    this.envRT = buildStudioEnv(renderer);

    // geometry from the SVG: 48 × 48 viewBox, y flipped
    const data = new SVGLoader().parse(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="${LOGO_PATH}"/></svg>`,
    );
    const shapes = data.paths.flatMap((p) => p.toShapes());
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 6,
      bevelEnabled: true,
      bevelThickness: 1.5,
      bevelSize: 0.55,
      bevelSegments: 10,
      curveSegments: 72,
    });
    geo.scale(1, -1, 1); // SVG y down → y up
    geo.center();
    geo.computeVertexNormals();
    this.geometry = geo;

    const uniforms = {
      uEnv: { value: this.envRT.texture },
      uIor: { value: 1.5 },
      uDispersion: { value: 0.8 }, // strength of the rainbow spread (chromatic aberration on the faces)
      uRough: { value: 0.12 }, // roughness: 0 = mirror highlights, more = softer
      uSpread: { value: 0.55 }, // channel spread on the faces (0 = no aberration)
      uOpacity: { value: 1 },
      uBack: { value: 0 },
    };
    this.material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      uniforms,
      depthWrite: true,
    });
    // the inner (back) faces in their own pass under the front ones: the glass reads as a volume
    this.backMaterial = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { ...uniforms, uBack: { value: 1 } },
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.renderOrder = 2;
    const backMesh = new THREE.Mesh(geo, this.backMaterial);
    backMesh.renderOrder = 1;
    this.mesh.add(backMesh);
    this.pivot.add(this.mesh);
    this.scene.add(this.pivot);
  }

  /** positions: screen centre → the header logo (from its DOM element) */
  layout(W: number, H: number, heroSize: number, navLogoEl: HTMLElement) {
    this.heroSize = heroSize;
    this.from.set(0, 0);
    const r = navLogoEl.getBoundingClientRect();
    this.to.set(r.left + r.width / 2 - W / 2, H / 2 - (r.top + r.height / 2));
    this.toSize = r.width;
  }

  /**
   * @param travel 0..1, the flight into the header (from the scroll)
   * @param fade   0..1, the dissolve at the header
   * @param intro  0..1, the appearance on load
   * @param mouse  the normalised cursor, or null
   * @param still  reduced motion: a fixed three-quarter pose (no sway, no cursor tilt, no turn-in)
   * @returns true while the logo shows (animates)
   */
  update(dt: number, travel: number, fade: number, intro: number, mouse: PointerN | null, still = false) {
    const visible = fade < 1 && intro > 0;
    this.pivot.visible = visible;
    if (!visible) return false;
    this.t += dt;
    const e = travel * travel * (3 - 2 * travel);

    // size: 48 = the viewBox width; shrinks to the header logo
    const size = THREE.MathUtils.lerp(this.heroSize, this.toSize, e);
    const introScale = 0.72 + 0.28 * (1 - Math.pow(1 - intro, 3));
    this.pivot.scale.setScalar((size / 48) * introScale);
    // the path is a light arc, not a straight line
    const x = THREE.MathUtils.lerp(this.from.x, this.to.x, e);
    const y = THREE.MathUtils.lerp(this.from.y, this.to.y, e) + Math.sin(Math.PI * e) * this.heroSize * 0.12;
    this.pivot.position.set(x, y, 0);

    // sway and cursor response (with inertia); strictly head-on at the header
    const k = 1 - Math.exp(-dt * 1.6);
    const tx = mouse ? mouse.y * 0.35 : 0;
    const ty = mouse ? mouse.x * 0.55 : 0;
    this.tilt.x += (tx - this.tilt.x) * k;
    this.tilt.y += (ty - this.tilt.y) * k;
    const free = 1 - e;
    this.mesh.rotation.set(
      (Math.sin(this.t * 0.6) * 0.12 + this.tilt.x) * free,
      (Math.sin(this.t * 0.45) * 0.38 + this.tilt.y) * free + (1 - intro) * 0.9,
      0,
    );
    if (still) this.mesh.rotation.set(0.08, 0.3, 0);
    this.material.uniforms.uOpacity.value = (1 - fade) * Math.min(1, intro * 1.4);
    return true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.backMaterial.dispose();
    this.envRT.dispose();
  }
}
