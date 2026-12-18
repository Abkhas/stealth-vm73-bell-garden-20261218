// garden-render.js — one dominant lived-in garden scene, never diagram panels.
// Bright dawn light, saturated actors, cones and noise rings drawn in-world,
// wooden signs carry the priced verbs, thin footer carries the real counts.
export function drawGarden(ctx, S) {
  const { level, player, wardens, surface, noiseR, prints, purse, secondsLeft, msg } = S;
  const W = 1024, H = 640;
  // dawn sky band + garden ground
  const sky = ctx.createLinearGradient(0, 0, 0, 150);
  sky.addColorStop(0, "#ffd98a"); sky.addColorStop(1, "#fff3cf");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 132);
  ctx.fillStyle = "#7ec850"; ctx.fillRect(0, 132, W, H - 132);
  for (let i = 0; i < 260; i++) { // grass flecks + flower dots, deterministic
    const x = (i * 173) % W, y = 140 + ((i * 97) % 440);
    ctx.fillStyle = i % 7 === 0 ? ["#ff5d8f", "#ffb020", "#ffffff", "#b388ff"][i % 4] : "#69b83e";
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 3.4 : 2.2, 0, 7); ctx.fill();
  }
  // glasshouse silhouette on the horizon
  ctx.fillStyle = "rgba(140,210,225,.75)";
  ctx.beginPath(); ctx.moveTo(640, 132); ctx.lineTo(700, 46); ctx.lineTo(900, 46); ctx.lineTo(962, 132); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2e6f79"; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(640 + i * 54, 132); ctx.lineTo(700 + i * 34, 46); ctx.stroke(); }
  ctx.fillStyle = "#ffdf6b"; ctx.beginPath(); ctx.arc(96, 58, 34, 0, 7); ctx.fill();
  // moss beds (silent) and gravel paths (loud) and puddles
  for (const m of level.moss) { ctx.fillStyle = "#2f9e5f"; rr(ctx, m.x, m.y, m.w, m.h, 18); ctx.fill(); }
  for (const g of level.gravel) {
    ctx.fillStyle = "#e8d9ae"; rr(ctx, g.x, g.y, g.w, g.h, 14); ctx.fill();
    ctx.fillStyle = "#c9b47e";
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(g.x + ((i * 61) % g.w), g.y + ((i * 37) % g.h), 2.4, 0, 7); ctx.fill(); }
  }
  for (const p of level.puddles) {
    ctx.fillStyle = "#7fd4e8"; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
  }
  // footprints in gravel
  ctx.fillStyle = "rgba(120,90,40,.8)";
  for (const f of prints) { ctx.beginPath(); ctx.ellipse(f.x, f.y, 5, 3, 0.6, 0, 7); ctx.fill(); }
  // exit gate + orchids
  sign(ctx, level.exit.x + 30, level.exit.y - 34, "EXIT · BANK $240");
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(level.exit.x, level.exit.y, 12, 64); ctx.fillRect(level.exit.x + 62, level.exit.y, 12, 64);
  orchid(ctx, level.orchid.x, level.orchid.y, "$240");
  orchid(ctx, level.secondOrchid.x, level.secondOrchid.y, "2nd $240");
  // bell hedges (cover)
  for (const h of level.hedges) {
    ctx.fillStyle = "#1e7d46"; rr(ctx, h.x, h.y, h.w, h.h, 16); ctx.fill();
    ctx.fillStyle = "#2fae5f";
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(h.x + ((i * 53) % h.w), h.y + ((i * 29) % h.h), 7, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#ffd23f";
    for (let i = 0; i < h.bells; i++) { ctx.beginPath(); ctx.arc(h.x + 14 + i * (h.w - 28) / Math.max(1, h.bells - 1), h.y + 8, 5, 0, 7); ctx.fill(); }
  }
  // patrol routes (learnable) + cones + wardens
  for (const w of wardens) {
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.setLineDash([6, 7]); ctx.lineWidth = 2;
    ctx.beginPath(); w.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
    const grad = ctx.createRadialGradient(w.x, w.y, 10, w.x, w.y, 230);
    grad.addColorStop(0, "rgba(255,190,40,.55)"); grad.addColorStop(1, "rgba(255,190,40,.04)");
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(w.x, w.y);
    ctx.arc(w.x, w.y, 230, w.face - 0.52, w.face + 0.52); ctx.closePath(); ctx.fill();
    if (w.ghost) { ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w.ghost.x, w.ghost.y, 16, 0, 7); ctx.stroke(); }
    actor(ctx, w.x, w.y, "#7b2d8b", "#ffd23f", `${w.name} ${Math.round(w.wary)}%`);
  }
  // player + noise ring (the rule, visible)
  if (noiseR > 0) {
    ctx.strokeStyle = surface === "moss" ? "rgba(20,140,90,.85)" : "rgba(230,60,40,.9)";
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(player.x, player.y, noiseR, 0, 7); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(player.x, player.y, noiseR * 0.66, 0, 7); ctx.stroke();
  }
  actor(ctx, player.x, player.y, "#0d8a5f", "#0d5c46", player.frozen ? "YOU · FROZEN" : "YOU");
  // headline ribbon across the sky, decision + number + loss in one line
  ctx.fillStyle = "#173f35"; ctx.fillRect(0, 0, W, 44);
  ctx.fillStyle = "#fff3cf"; ctx.font = "bold 25px system-ui"; ctx.textAlign = "center";
  ctx.fillText("GRAVEL SHOUTS · MOSS WHISPERS — bank $240 unseen or carry $480 and lose ALL", W / 2, 31);
  ctx.font = "bold 17px system-ui"; ctx.textAlign = "left"; ctx.fillStyle = "#173f35";
  ctx.fillText(`${level.garden} · dawn ${level.dawn}/12 · night ${Math.ceil(secondsLeft)}s · carried $${purse.carried} · banked $${purse.banked}`, 14, 122);
  if (msg) { ctx.fillStyle = "#b02a20"; ctx.font = "bold 20px system-ui"; ctx.fillText(msg, 14, 150); }
  // footer: priced verbs + real scale counts
  ctx.fillStyle = "#173f35"; ctx.fillRect(0, H - 52, W, 52);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 18px system-ui";
  ctx.fillText("1 PEBBLE -$30   2 FREEZE (wary cools)   3 DASH gravel EV -$312   4 CARRY $480 lose-all", 14, H - 30);
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 15px system-ui";
  ctx.fillText("216 levels · 864 wardens · 648 medals · 24 cover kinds · WASD move · Shift freeze · Space dash · M almanac", 14, H - 9);
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function sign(ctx, x, y, text) {
  ctx.font = "bold 16px system-ui"; const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 3, y, 6, 30);
  ctx.fillStyle = "#fff7dd"; rr(ctx, x - w / 2, y - 26, w, 28, 7); ctx.fill();
  ctx.strokeStyle = "#173f35"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#173f35"; ctx.textAlign = "center"; ctx.fillText(text, x, y - 7);
}
function orchid(ctx, x, y, label) {
  ctx.strokeStyle = "#1e7d46"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = "#ff5d8f";
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 10, 11, 7, a, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
  sign(ctx, x, y - 30, `MOON ORCHID ${label}`);
}
function actor(ctx, x, y, coat, hat, label) {
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + 30, 24, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat; ctx.beginPath();
  ctx.moveTo(x - 17, y + 30); ctx.lineTo(x + 17, y + 30); ctx.lineTo(x + 12, y - 22); ctx.lineTo(x - 12, y - 22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#173f35"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(x, y - 34, 13, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = hat; ctx.fillRect(x - 17, y - 48, 34, 9); ctx.strokeRect(x - 17, y - 48, 34, 9);
  ctx.font = "bold 15px system-ui"; const w = ctx.measureText(label).width + 14;
  ctx.fillStyle = "rgba(255,247,221,.94)"; rr(ctx, x - w / 2, y - 78, w, 22, 8); ctx.fill();
  ctx.fillStyle = "#173f35"; ctx.textAlign = "center"; ctx.fillText(label, x, y - 63);
}
