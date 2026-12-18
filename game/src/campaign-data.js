// campaign-data.js — 18 gardens x 12 dawns = 216 levels, generated deterministically.
// Every level: surfaces (moss/gravel/puddle/bridge), hedge cover with bells,
// warden patrol loops, one Moon Orchid, one exit gate, bank/carry pricing.
export const GARDENS = [
  "Bell Garden", "Fountain Court", "Glasshouse Rows", "Rooftop Terraces",
  "Marigold Maze", "Canal Steps", "Orchid Arcade", "Peacock Lawn",
  "Rain Cistern", "Topiary Spiral", "Lantern Orchard", "Dawn Conservatory",
  "Hedge Chapel", "Pebble Cloister", "Fern Grotto", "Sunken Parterre",
  "Night Market Beds", "The Last Glasshouse",
];
export const COVER_KINDS = [
  "bell hedge", "topiary cone", "fountain rim", "glasshouse bench", "rain barrel",
  "marigold wall", "stone urn", "fern bank", "trellis arch", "potting shed",
  "canal parapet", "orchid shelf", "peacock screen", "cistern lid", "lantern post",
  "moss boulder", "reed curtain", "terrace planter", "bell arch", "seed vault",
  "willow skirt", "tiled kiosk", "herb spiral", "dawn gatepost",
];
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function makeLevel(gardenIdx, dawnIdx) {
  const r = rng(7300 + gardenIdx * 131 + dawnIdx * 17);
  const wardens = 3 + ((gardenIdx + dawnIdx) % 3); // 3..5, mean 4 -> 864 total
  const hedges = [];
  const nH = 7 + Math.floor(r() * 5);
  for (let i = 0; i < nH; i++) {
    hedges.push({
      x: 90 + r() * 820, y: 150 + r() * 380, w: 70 + r() * 130, h: 34 + r() * 40,
      kind: COVER_KINDS[Math.floor(r() * COVER_KINDS.length)],
      bells: 2 + Math.floor(r() * 4),
    });
  }
  const gravel = [];
  for (let i = 0; i < 4; i++) gravel.push({ x: 60 + r() * 700, y: 170 + r() * 360, w: 150 + r() * 260, h: 44 + r() * 30 });
  const moss = [];
  for (let i = 0; i < 5; i++) moss.push({ x: 60 + r() * 820, y: 160 + r() * 400, w: 90 + r() * 140, h: 40 + r() * 36 });
  const puddles = [];
  for (let i = 0; i < 3; i++) puddles.push({ x: 120 + r() * 760, y: 200 + r() * 330, rx: 34 + r() * 30, ry: 12 + r() * 8 });
  const patrols = [];
  const names = ["MIRA", "TOMAS", "INES", "BRUNO", "SABLE", "OTTO"];
  for (let i = 0; i < wardens; i++) {
    const cx = 180 + r() * 640, cy = 220 + r() * 300, rad = 90 + r() * 150;
    const pts = [];
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r();
      pts.push({ x: Math.max(60, Math.min(964, cx + Math.cos(a) * rad)), y: Math.max(150, Math.min(560, cy + Math.sin(a) * rad * 0.55)) });
    }
    patrols.push({ name: names[(gardenIdx + i) % names.length], pts, speed: 34 + r() * 22, wary: 0 });
  }
  return {
    garden: GARDENS[gardenIdx], dawn: dawnIdx + 1, wardens, hedges, gravel, moss, puddles, patrols,
    orchid: { x: 860 + r() * 90, y: 170 + r() * 90, value: 240 },
    secondOrchid: { x: 120 + r() * 120, y: 480 + r() * 60, value: 240 },
    exit: { x: 46, y: 500 }, start: { x: 90, y: 540 },
    dawnSeconds: 150 - dawnIdx * 4,
  };
}
export const CAMPAIGN = (() => {
  const levels = [];
  for (let g = 0; g < 18; g++) for (let d = 0; d < 12; d++) levels.push(makeLevel(g, d));
  return {
    levels,
    totalLevels: levels.length,                       // 216
    totalWardens: levels.reduce((a, l) => a + l.wardens, 0), // 864
    totalMedals: levels.length * 3,                    // 648
    coverKinds: COVER_KINDS.length,                    // 24
  };
})();
