// Étalonnage partagé (ciel du site, nuages du premier plan, objectif de l'appareil photo). La photo : Poly Haven « Rosendal Plains 2 » (CC0), de vrais cumulus bien dessinés
// sur un ciel dégagé. On garde le modelé réel des nuages (blancs, ombres lilas clair) et on adoucit seulement le bleu du ciel : pêche à l'horizon, rose pâle, puis bleu lavande.
// e = hauteur (0 horizon, 1 zénith), g = proximité du soleil (0 à 1).
export const SOIR = `vec3 nuageSoir(float l, float g){ float s = smoothstep(.42, 1., l); vec3 n = mix(vec3(.66, .62, .82), vec3(.93, .86, .92), smoothstep(0., .5, s)); n = mix(n, vec3(1., .985, .97), smoothstep(.4, 1., s)); return n + vec3(.03, .012, -.01) * g; }
    vec3 soir3(vec3 c, float e, float g){ e = clamp(e, 0., 1.15); float l = dot(c, vec3(.3, .59, .11)), w = smoothstep(.36, .84, c.r / max(c.b, .02));
      vec3 f = mix(vec3(.99, .80, .72), vec3(.92, .64, .76), smoothstep(0., .30, e)); f = mix(f, vec3(.62, .60, .88), smoothstep(.24, .66, e)); f = mix(f, vec3(.38, .47, .82), smoothstep(.6, 1.1, e)); f *= .90 + .22 * smoothstep(.05, .5, l); f += vec3(.07, .035, 0.) * g * (1. - smoothstep(0., .7, e));
      vec3 n = nuageSoir(mix(.97, l, smoothstep(.5, 1., w)), g); n = mix(n, mix(n, f, .3), 1. - smoothstep(0., .22, e)); return mix(f, n, w); }
    vec3 soir(vec3 c, float e){ return soir3(c, e, .3); }`;
