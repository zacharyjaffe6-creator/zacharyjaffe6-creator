// Étalonnage « coucher de soleil » partagé (ciel du site, nuages du premier plan, objectif de l'appareil photo).
// e = hauteur dans le ciel (0 horizon, 1 zénith), g = proximité du soleil (0 à 1). On garde le relief de la vraie photo : ombres prune, corps rose, crêtes pêche puis or.
export const SOIR = `vec3 nuageSoir(float l, float g){ float s = smoothstep(.46, .98, l); vec3 n = mix(vec3(.47, .24, .49), vec3(.88, .40, .57), smoothstep(0., .42, s)); n = mix(n, vec3(1., .64, .59), smoothstep(.34, .74, s)); n = mix(n, vec3(1., .90, .76), smoothstep(.70, 1., s)); return mix(n, n * vec3(1.07, .98, .82) + vec3(.045, .02, 0.), g * .75); }
    vec3 soir3(vec3 c, float e, float g){ float l = dot(c, vec3(.3, .59, .11)), w = smoothstep(.34, .86, c.r / max(c.b, .02)); e = clamp(e, 0., 1.15);
      vec3 f = mix(vec3(1., .78, .50), vec3(1., .57, .52), smoothstep(0., .22, e)); f = mix(f, vec3(.965, .44, .62), smoothstep(.16, .46, e)); f = mix(f, vec3(.79, .38, .70), smoothstep(.40, .74, e)); f = mix(f, vec3(.53, .30, .66), smoothstep(.68, 1.1, e));
      f += vec3(.15, .085, -.02) * g * (1. - smoothstep(0., .8, e)); f *= .90 + .20 * smoothstep(.05, .5, l);
      vec3 n = nuageSoir(l, g); n = mix(n, mix(n, f, .4), 1. - smoothstep(0., .25, e)); return mix(f, n, w); }
    vec3 soir(vec3 c, float e){ return soir3(c, e, .3); }`;
