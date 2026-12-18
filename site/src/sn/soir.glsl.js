// Étalonnage « coucher de soleil » partagé (ciel du site, caméra).
export const SOIR = `vec3 soir(vec3 c, float e){ float l = dot(c, vec3(.3, .59, .11)), w = smoothstep(.22, .70, c.r) * smoothstep(.02, .30, min(c.r, c.g)); e = clamp(e, 0., 1.);
      vec3 f = mix(vec3(1., .70, .56), vec3(.985, .50, .66), smoothstep(.0, .42, e)); f = mix(f, vec3(.74, .42, .70), smoothstep(.38, .82, e)); f = mix(f, vec3(.50, .32, .64), smoothstep(.78, 1.15, e)); f *= .86 + .28 * smoothstep(.05, .5, l);
      vec3 n = mix(vec3(.80, .40, .56), vec3(1., .80, .74), smoothstep(.42, .80, l)); n = mix(n, vec3(1., .955, .91), smoothstep(.80, .99, l)); n += vec3(.10, .03, -.03) * (1. - e) * smoothstep(.5, .9, l); return mix(f, n, w); }`;
