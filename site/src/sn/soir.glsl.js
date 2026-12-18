// Étalonnage partagé (ciel du site, nuages du premier plan, objectif de l'appareil photo). Le ciel est une vraie photo d'aube rose (Poly Haven « Pink Sunrise », CC0) :
// on ne redessine rien, on pousse seulement le rose et la chaleur. e = hauteur (0 horizon, 1 zénith), g = proximité du soleil (0 à 1).
export const SOIR = `vec3 nuageSoir(float l, float g){ float s = pow(smoothstep(.30, 1., l), 1.35); vec3 n = mix(vec3(.60, .40, .68), vec3(.97, .66, .78), smoothstep(0., .55, s)); n = mix(n, vec3(1., .90, .88), smoothstep(.45, 1., s)); return n * (1. + .05 * g) + vec3(.03, .012, 0.) * g; }
    vec3 soir3(vec3 c, float e, float g){ e = clamp(e, 0., 1.15); float l = dot(c, vec3(.3, .59, .11)); c = pow(c, vec3(1.10, 1.50, 1.75)); l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.22); c *= vec3(1.13, .96, .86); c = mix(c, c * c * (3. - 2. * c), .45);
      c = mix(c, c * vec3(.86, .74, .92), smoothstep(.45, 1.1, e) * .6); c += vec3(.12, .06, -.01) * g * (1. - smoothstep(0., .7, e)); return clamp(c, 0., 1.); }
    vec3 soir(vec3 c, float e){ return soir3(c, e, .3); }`;
