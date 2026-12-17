/**
 * The cursor trail: as the mouse moves over the home page it stamps a ragged disc of red glyphs on an 18 px grid
 * (# % @ * + = -), which cycle, fade to ":" and "·" and die after 850 ms. A mask of every text element is drawn over
 * it with source-atop, so wherever the disc covers a letter, that part of the letter lights up white. Off on the
 * lily, on touch screens and with reduced motion.
 */
const GLYPHS = ["#", "%", "@", "*", "+", "=", "-"];
const LIFE_MS = 850;
const SPACING = 18;
const MAX_PARTICLES = 1400;

type Particle = { x: number; y: number; born: number; seed: number; opacity: number; color: string };

export type CursorParts = {
  home: HTMLElement;
  canvas: HTMLCanvasElement;
  color: string;
  /** True when the point is on the lily (no trail there). */
  onFlower: (x: number, y: number) => boolean;
  licht?: string;
};

export function mountCursor({ home, canvas, color, onFlower, licht = '#ffffff' }: CursorParts) {
  canvas.setAttribute("aria-hidden", "true");
  home.append(canvas);
  const context = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");
  const particles = new Map<string, Particle>();
  let previous: { x: number; y: number } | null = null;
  let frame: number | null = null;
  let width = 0;
  let height = 0;
  let textMask: HTMLCanvasElement | null = null;

  function resize() {
    if (!context) return;
    textMask = null;
    width = home.clientWidth;
    height = home.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.font = '600 17px "Archivo Variable",sans-serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
  }

  /** Every letter of the page's text, white on transparent, at its exact place. */
  function buildTextMask() {
    const mask = document.createElement("canvas");
    textMask = mask;
    mask.width = canvas.width;
    mask.height = canvas.height;
    const maskContext = mask.getContext("2d");
    if (!maskContext) return;
    const ratio = Math.min(devicePixelRatio, 2);
    maskContext.scale(ratio, ratio);
    maskContext.fillStyle = licht;
    const basis = home.getBoundingClientRect();
    maskContext.translate(-basis.left, -basis.top);
    for (const element of home.querySelectorAll<HTMLElement>("[data-text]")) {
      const style = getComputedStyle(element);
      maskContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      maskContext.letterSpacing = '0px';
      maskContext.textBaseline = "alphabetic";
      const metrics = maskContext.measureText("Hg");
      const ascent = metrics.fontBoundingBoxAscent || parseFloat(style.fontSize) * 0.8;
      const descent = metrics.fontBoundingBoxDescent || parseFloat(style.fontSize) * 0.2;
      const isWord = element.dataset.text === "word";
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? "";
        for (let index = 0; index < text.length; index++) {
          const range = document.createRange();
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          const rect = range.getBoundingClientRect();
          const baseline = rect.top + (rect.height - ascent - descent) / 2 + ascent;
          maskContext.fillText(text[index], rect.left, baseline);
          if (isWord) {
            maskContext.lineWidth = parseFloat(style.fontSize) * 0.02451;
            maskContext.strokeStyle = "#ffffff";
            maskContext.strokeText(text[index], rect.left, baseline);
          }
        }
      }
    }
  }

  function draw(now: number) {
    if (!context) return;
    context.clearRect(0, 0, width, height);
    for (const [key, particle] of particles) {
      const age = now - particle.born;
      if (age >= LIFE_MS) {
        particles.delete(key);
        continue;
      }
      context.globalAlpha = Math.pow(1 - age / LIFE_MS, 0.65) * particle.opacity;
      context.fillStyle = particle.color;
      const glyph = (Math.floor(age / 55) + particle.seed) % GLYPHS.length;
      const character = age > 580 ? "·" : age > 360 ? ":" : GLYPHS[glyph];
      context.fillText(character, particle.x, particle.y);
    }
    if (!textMask) buildTextMask();
    context.save();
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-atop";
    if (textMask) context.drawImage(textMask, 0, 0, width, height);
    context.restore();
    frame = particles.size ? requestAnimationFrame(draw) : null;
  }

  // Stable cell noise keeps the edge irregular as overlapping stamps pass.
  const noise = (value: number) => {
    const hash = Math.sin(value) * 43758.5453;
    return hash - Math.floor(hash);
  };

  const onAnimationEnd = () => {
    textMask = null;
  };
  const onMove = (event: PointerEvent) => {
    if (onFlower(event.clientX, event.clientY)) {
      previous = null;
      return;
    }
    if (!context || reduced.matches || !finePointer.matches) return;
    const basis = home.getBoundingClientRect(), ex = event.clientX - basis.left, ey = event.clientY - basis.top;
    const now = performance.now();
    const start = previous || { x: ex, y: ey };
    const distance = Math.hypot(ex - start.x, ey - start.y);
    const steps = Math.min(14, Math.max(1, Math.ceil(distance / 10)));
    for (let step = 1; step <= steps; step++) {
      const progress = step / steps;
      const x = start.x + (ex - start.x) * progress;
      const y = start.y + (ey - start.y) * progress;
      const column = Math.round(x / SPACING);
      const row = Math.round(y / SPACING);
      for (let dx = -6; dx <= 6; dx++) {
        for (let dy = -6; dy <= 6; dy++) {
          if (dx * dx + dy * dy > 42) continue;
          const cellX = column + dx;
          const cellY = row + dy;
          const edgeNoise = noise(cellX * 127.1 + cellY * 311.7);
          const reach = Math.hypot(dx, dy);
          const localRadius = 3.6 + edgeNoise * 2.8;
          if (reach > localRadius) continue;
          if (reach > 2.5 && noise(cellX * 269.5 + cellY * 183.3) < 0.25) continue;
          particles.set(cellX + "/" + cellY, {
            x: (column + dx) * SPACING,
            y: (row + dy) * SPACING,
            born: now - reach * 29,
            seed: Math.floor(Math.random() * GLYPHS.length),
            opacity: 1 - reach * 0.06,
            color,
          });
        }
      }
    }
    while (particles.size > MAX_PARTICLES) {
      const oldest = particles.keys().next().value;
      if (oldest === undefined) break;
      particles.delete(oldest);
    }
    previous = { x: ex, y: ey };
    if (frame === null) frame = requestAnimationFrame(draw);
  };
  const onLeave = () => {
    previous = null;
  };
  home.addEventListener("animationend", onAnimationEnd);
  home.addEventListener("pointermove", onMove);
  home.addEventListener("pointerleave", onLeave);
  window.addEventListener("resize", resize);
  resize();
  const mo = new MutationObserver(() => { textMask = null; });
  mo.observe(home, { subtree: true, characterData: true, childList: true });
  const ro = new ResizeObserver(resize);
  ro.observe(home);
  return () => {
    mo.disconnect();
    ro.disconnect();
    if (frame !== null) cancelAnimationFrame(frame);
    home.removeEventListener("animationend", onAnimationEnd);
    home.removeEventListener("pointermove", onMove);
    home.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("resize", resize);
    canvas.remove();
  };
}
