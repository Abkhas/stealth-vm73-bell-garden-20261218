// warden-hearing.js — patrols you can learn, ears before eyes, belief ghosts.
// A warden who hears a ring turns toward it and walks to the last heard spot
// (the ghost); suspicion cools when you freeze on moss. Recovery is priced in
// bell-economy.js, never free.
export class Warden {
  constructor(patrol) {
    this.name = patrol.name; this.pts = patrol.pts; this.speed = patrol.speed;
    this.x = patrol.pts[0].x; this.y = patrol.pts[0].y; this.seg = 0;
    this.face = 0; this.wary = 0; this.state = "patrol"; // patrol|turn|search|chase
    this.ghost = null; this.stateT = 0;
  }
  hear(px, py, radius) {
    const d = Math.hypot(px - this.x, py - this.y);
    if (d > radius) return false;
    const closeness = 1 - d / Math.max(radius, 1);
    this.wary = Math.min(100, this.wary + 14 + closeness * 46);
    this.ghost = { x: px, y: py };
    if (this.state === "patrol") { this.state = "turn"; this.stateT = 0; }
    return true;
  }
  sees(px, py, hidden) {
    if (hidden) return false;
    const d = Math.hypot(px - this.x, py - this.y);
    if (d > 230) return false;
    let a = Math.atan2(py - this.y, px - this.x) - this.face;
    while (a > Math.PI) a -= 2 * Math.PI;
    while (a < -Math.PI) a += 2 * Math.PI;
    return Math.abs(a) < 0.52; // ~60 degree cone
  }
  update(dt, player, hidden, noiseR) {
    this.stateT += dt;
    if (this.sees(player.x, player.y, hidden)) {
      this.wary = Math.min(100, this.wary + dt * 55);
      this.ghost = { x: player.x, y: player.y };
      if (this.wary > 72) this.state = "chase";
    } else if (noiseR > 0) {
      this.hear(player.x, player.y, noiseR);
    } else {
      this.wary = Math.max(0, this.wary - dt * (player.frozen ? 16 : 6));
    }
    const go = (tx, ty, sp) => {
      const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy);
      if (d < 6) return true;
      this.face = Math.atan2(dy, dx);
      this.x += (dx / d) * sp * dt; this.y += (dy / d) * sp * dt;
      return false;
    };
    if (this.state === "patrol") {
      const t = this.pts[(this.seg + 1) % this.pts.length];
      if (go(t.x, t.y, this.speed)) this.seg = (this.seg + 1) % this.pts.length;
    } else if (this.state === "turn") {
      if (this.ghost) this.face = Math.atan2(this.ghost.y - this.y, this.ghost.x - this.x);
      if (this.stateT > 0.7) { this.state = "search"; this.stateT = 0; }
    } else if (this.state === "search") {
      if (!this.ghost || go(this.ghost.x, this.ghost.y, this.speed * 1.35) || this.stateT > 5) {
        this.state = "patrol"; this.ghost = null; this.stateT = 0;
      }
    } else if (this.state === "chase") {
      go(player.x, player.y, this.speed * 2.1);
      if (this.wary < 40) this.state = "search";
    }
    return this.state === "chase" && Math.hypot(player.x - this.x, player.y - this.y) < 30;
  }
}
