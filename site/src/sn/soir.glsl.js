// Étalonnage partagé (ciel du site, nuages du premier plan, objectif de l'appareil photo). La photo : Poly Haven « Rosendal Plains 2 » (CC0), de vrais cumulus séparés
// sur un ciel dégagé. Début de coucher de soleil : le ciel reste bleu, il rosit seulement vers l'horizon ; les nuages restent blancs, avec un reflet rose léger par en dessous.
// e = hauteur (0 horizon, 1 zénith), g = proximité du soleil (0 à 1).
export const SOIR = `vec3 nuageSoir(float l, float g){ float s = smoothstep(.40, 1., l); vec3 n = mix(vec3(.70, .72, .88), vec3(.93, .92, .97), smoothstep(0., .5, s)); n = mix(n, vec3(1.), smoothstep(.4, 1., s)); return n + vec3(.035, .008, -.012) * g * (1. - s * .5); }
    vec3 soir3(vec3 c, float e, float g){ e = clamp(e, 0., 1.15); float l = dot(c, vec3(.3, .59, .11)), w = smoothstep(.36, .84, c.r / max(c.b, .02));
      vec3 f = mix(vec3(1., .80, .72), vec3(.93, .74, .84), smoothstep(0., .13, e)); f = mix(f, vec3(.60, .74, .95), smoothstep(.08, .36, e)); f = mix(f, vec3(.33, .54, .90), smoothstep(.32, .80, e)); f = mix(f, vec3(.22, .40, .80), smoothstep(.75, 1.15, e)); f *= .92 + .18 * smoothstep(.05, .5, l); f += vec3(.09, .03, -.01) * g * (1. - smoothstep(0., .45, e));
      vec3 n = nuageSoir(mix(.97, l, smoothstep(.5, 1., w)), g); n = mix(n, n * vec3(1.03, .93, .93) + vec3(.03, 0., 0.), (1. - smoothstep(.0, .30, e)) * .7); return mix(f, n, w); }
    vec3 soir(vec3 c, float e){ return soir3(c, e, .3); }`;
