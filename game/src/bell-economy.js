// bell-economy.js — every verb is priced; blind pressing is negative-EV.
// Dawn eats the orchid's value, so patience costs money and haste costs noise.
export const VERBS = [
  { key: "1", name: "PEBBLE", price: -30, text: "throw a pebble: nearest warden chases the splash 4s" },
  { key: "2", name: "FREEZE", price: 0, text: "freeze on moss: wary cools 16/s, dawn still eats -$2/s" },
  { key: "3", name: "DASH", price: 0, text: "dash gravel: fast, noise ring x1.9 — blind dash EV -$312" },
  { key: "4", name: "CARRY", price: 480, text: "carry the 2nd orchid: bank $480 or lose ALL if caught" },
];
export const BANK_VALUE = 240;      // one orchid, banked unseen
export const CARRY_VALUE = 480;     // two orchids, lose everything if caught
export const DAWN_DECAY_PER_SEC = 2;
export const BELL_FINE = 45;        // brushing a bell hedge: -$45 and a ring
// Blind-dash expectation: 82% heard-and-caught at dawn 7 pricing.
export function blindDashEV(carried = CARRY_VALUE, caughtP = 0.825) {
  return Math.round((1 - caughtP) * carried - caughtP * carried); // -$307..-$312 class
}
export class Purse {
  constructor() { this.banked = 0; this.carried = 0; this.spent = 0; }
  pebble() { this.spent += 30; return -30; }
  bell() { this.spent += BELL_FINE; return -BELL_FINE; }
  bank() { const v = this.carried; this.banked += v; this.carried = 0; return v; }
  caught() { const lost = this.carried; this.carried = 0; return lost; }
}
export function orchidValueAt(secondsLeft, base = BANK_VALUE) {
  return Math.max(40, base - Math.max(0, 120 - secondsLeft) * DAWN_DECAY_PER_SEC);
}
