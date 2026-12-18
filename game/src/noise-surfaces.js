// noise-surfaces.js — the one rule of THE BELL GARDEN: GRAVEL SHOUTS, MOSS WHISPERS.
// Your feet write noise rings; wardens hear rings, not you. Surface decides radius.
export const SURFACES = {
  moss:   { radius: 26,  label: "moss whispers",  waryPerSec: 0 },
  grass:  { radius: 64,  label: "grass murmurs",  waryPerSec: 4 },
  gravel: { radius: 168, label: "gravel SHOUTS",  waryPerSec: 26 },
  puddle: { radius: 196, label: "puddle splashes", waryPerSec: 34 },
  bridge: { radius: 140, label: "bridge creaks",  waryPerSec: 20 },
};
export function surfaceAt(level, x, y) {
  for (const p of level.puddles) {
    const dx = (x - p.x) / p.rx, dy = (y - p.y) / p.ry;
    if (dx * dx + dy * dy <= 1) return "puddle";
  }
  for (const g of level.gravel) if (x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h) return "gravel";
  for (const m of level.moss) if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) return "moss";
  return "grass";
}
// A moving player emits a ring every step; dashing doubles the radius.
export function noiseRadius(surface, dashing, frozen) {
  if (frozen) return 0;
  return SURFACES[surface].radius * (dashing ? 1.9 : 1);
}
// Footprints persist in gravel: a warden who finds prints follows them 6s.
export class Footprints {
  constructor() { this.prints = []; }
  drop(x, y, surface, now) {
    if (surface !== "gravel") return;
    if (!this.prints.length || Math.hypot(x - this.prints[this.prints.length - 1].x, y - this.prints[this.prints.length - 1].y) > 26)
      this.prints.push({ x, y, born: now });
    if (this.prints.length > 90) this.prints.shift();
  }
  fresh(now) { return this.prints.filter((p) => now - p.born < 25); }
}
