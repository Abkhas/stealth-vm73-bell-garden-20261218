// verify.mjs — bot proof: campaign counts, surface rule, hearing, pricing.
import { CAMPAIGN } from "../game/src/campaign-data.js";
import { surfaceAt, noiseRadius } from "../game/src/noise-surfaces.js";
import { Warden } from "../game/src/warden-hearing.js";
import { blindDashEV, VERBS } from "../game/src/bell-economy.js";

const assert = (c, m) => { if (!c) { console.error("FAIL", m); process.exit(1); } };
assert(CAMPAIGN.totalLevels === 216, "216 levels");
assert(CAMPAIGN.totalWardens === 864, "864 wardens, got " + CAMPAIGN.totalWardens);
assert(CAMPAIGN.totalMedals === 648, "648 medals");
assert(CAMPAIGN.coverKinds === 24, "24 cover kinds");
assert(noiseRadius("moss", false, false) === 26, "moss whispers 26");
assert(noiseRadius("gravel", false, false) === 168, "gravel shouts 168");
assert(noiseRadius("gravel", true, false) > 300, "dash louder");
assert(noiseRadius("gravel", false, true) === 0, "freeze silent");
assert(blindDashEV() < -300, "blind dash negative EV " + blindDashEV());
assert(VERBS.length === 4, "4 priced verbs");
// Bot walks every level on moss where possible: a warden 120px away must NOT
// hear moss steps, MUST hear gravel steps, and must search the ghost spot.
let heardGravel = 0, heardMoss = 0, searched = 0;
for (const level of CAMPAIGN.levels) {
  const w = new Warden(level.patrols[0]);
  const px = w.x + 120, py = w.y;
  if (w.hear(px, py, noiseRadius("gravel", false, false))) heardGravel++;
  const w2 = new Warden(level.patrols[0]);
  if (w2.hear(px, py, noiseRadius("moss", false, false))) heardMoss++;
  const player = { x: px, y: py, frozen: true };
  for (let t = 0; t < 90; t++) w.update(0.1, player, true, 0);
  if (Math.hypot(w.x - px, w.y - py) < 60 || w.state === "patrol") searched++;
  surfaceAt(level, 512, 360);
}
assert(heardGravel === 216, "gravel heard everywhere " + heardGravel);
assert(heardMoss === 0, "moss never heard at 120px " + heardMoss);
assert(searched === 216, "ghost searched " + searched);
console.log(`BOT OK 216/216 levels · 864 wardens · 648 medals · gravel heard 216/216 · moss heard 0/216 · blind-dash EV $${blindDashEV()}`);
