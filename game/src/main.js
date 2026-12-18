// main.js — THE BELL GARDEN engine: move, be heard, price every verb, bank or carry.
// Steal the Moon Orchid and reach the gate unseen. Gravel shouts, moss whispers.
import { CAMPAIGN } from "./campaign-data.js";
import { surfaceAt, noiseRadius, Footprints } from "./noise-surfaces.js";
import { Warden } from "./warden-hearing.js";
import { Purse, BELL_FINE } from "./bell-economy.js";
import { ALMANAC, medalsFor, gradeFor } from "./codex-almanac.js";
import { drawGarden } from "./garden-render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let levelIdx = 0, level, wardens, player, purse, prints, secondsLeft, msg, msgT, maxWary, showAlmanac = false;
const keys = {};

function load(i) {
  levelIdx = ((i % CAMPAIGN.levels.length) + CAMPAIGN.levels.length) % CAMPAIGN.levels.length;
  level = CAMPAIGN.levels[levelIdx];
  wardens = level.patrols.map((p) => new Warden(p));
  player = { x: level.start.x, y: level.start.y, frozen: false, dashing: false, hasOrchid: false, hasSecond: false };
  purse = new Purse(); prints = new Footprints();
  secondsLeft = level.dawnSeconds; msg = ""; msgT = 0; maxWary = 0;
}
function hidden() {
  return level.hedges.some((h) => player.x > h.x - 6 && player.x < h.x + h.w + 6 && player.y > h.y - 6 && player.y < h.y + h.h + 26);
}
function say(t) { msg = t; msgT = 3.2; }
function pebble() {
  purse.pebble();
  let best = null, bd = 1e9;
  for (const w of wardens) { const d = Math.hypot(w.x - player.x, w.y - player.y); if (d < bd) { bd = d; best = w; } }
  if (best) { best.ghost = { x: player.x + 190, y: player.y - 60 }; best.state = "search"; best.stateT = 0; best.wary = Math.max(best.wary, 35); }
  say("Pebble splash -$30: a warden chases the sound, not you.");
}
addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === "1") pebble();
  if (e.key.toLowerCase() === "m") showAlmanac = !showAlmanac;
  if (e.key.toLowerCase() === "r") load(levelIdx);
  if (e.key.toLowerCase() === "n") load(levelIdx + 1);
});
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

let last = performance.now(), bellCooldown = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  secondsLeft -= dt; msgT -= dt; bellCooldown -= dt;
  player.frozen = !!(keys["shift"] || keys["2"]);
  player.dashing = !!(keys[" "] || keys["3"]);
  let dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
  let dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
  const moving = (dx || dy) && !player.frozen;
  if (moving) {
    const sp = player.dashing ? 265 : 138, n = Math.hypot(dx, dy);
    player.x = Math.max(24, Math.min(1000, player.x + (dx / n) * sp * dt));
    player.y = Math.max(150, Math.min(578, player.y + (dy / n) * sp * dt));
  }
  const surface = surfaceAt(level, player.x, player.y);
  const noiseR = moving ? noiseRadius(surface, player.dashing, false) : 0;
  prints.drop(player.x, player.y, surface, now / 1000);
  // brushing a bell hedge rings it: fine + a heard ring at your spot
  if (moving && bellCooldown <= 0 && level.hedges.some((h) =>
    player.x > h.x - 4 && player.x < h.x + h.w + 4 && player.y > h.y - 4 && player.y < h.y + h.h + 4)) {
    purse.bell(); bellCooldown = 2.5;
    for (const w of wardens) w.hear(player.x, player.y, 210);
    say(`Bell hedge rings! -$${BELL_FINE} and every warden heard that.`);
  }
  let caught = false;
  for (const w of wardens) { if (w.update(dt, player, hidden(), noiseR)) caught = true; maxWary = Math.max(maxWary, w.wary); }
  if (!player.hasOrchid && Math.hypot(player.x - level.orchid.x, player.y - level.orchid.y) < 34) {
    player.hasOrchid = true; purse.carried += 240; say("Moon Orchid taken: carrying $240. Bank it, or risk the 2nd for $480?");
  }
  if (player.hasOrchid && !player.hasSecond && keys["4"] &&
      Math.hypot(player.x - level.secondOrchid.x, player.y - level.secondOrchid.y) < 40) {
    player.hasSecond = true; purse.carried += 240; say("CARRY $480: caught now means lose ALL.");
  }
  if (player.hasOrchid && Math.hypot(player.x - level.exit.x - 36, player.y - level.exit.y - 30) < 46) {
    const banked = purse.bank();
    const medals = medalsFor({ maxWary, banked, secondsLeft });
    say(`BANKED $${banked} unseen. Medals: ${medals.join(" ") || "none"} · grade ${gradeFor(medals.length)}. N = next dawn.`);
    player.hasOrchid = false;
  }
  if (caught) { const lost = purse.caught(); say(`CAUGHT by ear and eye — lost $${lost}. R = retry this dawn.`); load(levelIdx); }
  if (secondsLeft <= 0) { say("Dawn. The orchid wilts to $40 and the garden wakes. R = retry."); secondsLeft = 0; }
  drawGarden(ctx, { level, player, wardens, surface, noiseR, prints: prints.fresh(now / 1000), purse, secondsLeft, msg: msgT > 0 ? msg : "" });
  if (showAlmanac) {
    ctx.fillStyle = "rgba(23,63,53,.94)"; ctx.fillRect(120, 70, 784, 500);
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 30px system-ui"; ctx.textAlign = "left";
    ctx.fillText("THE GARDENER'S ALMANAC", 150, 118);
    ctx.font = "bold 19px system-ui";
    ALMANAC.forEach(([a, b], i) => {
      ctx.fillStyle = "#ffd98a"; ctx.fillText(a, 150, 164 + i * 48);
      ctx.fillStyle = "#ffffff"; ctx.font = "17px system-ui"; ctx.fillText(b, 150, 188 + i * 48); ctx.font = "bold 19px system-ui";
    });
  }
  requestAnimationFrame(frame);
}
load(0);
requestAnimationFrame(frame);
// Bot hook for verification: prove the campaign shape without a human.
window.__bellGarden = { CAMPAIGN, load, state: () => ({ levelIdx, secondsLeft, maxWary }) };
