// codex-almanac.js — the gardener's almanac (M): surfaces, wardens, medals.
// Medals per level: UNHEARD (no warden past 40% wary), RICH (bank $400+),
// DAWN-FAST (out with 60s of night left). 216 levels x 3 = 648 medals.
export const ALMANAC = [
  ["GRAVEL SHOUTS", "noise ring 168px; footprints stay 25s and wardens follow them"],
  ["MOSS WHISPERS", "noise ring 26px; freeze here and wary cools 16/s"],
  ["PUDDLE SPLASHES", "ring 196px, but a pebble splash pulls a warden for 4s"],
  ["BELL HEDGES", "cover that rings: brush one and pay -$45 plus a heard ring"],
  ["BELIEF GHOST", "a warden searches the last spot he heard, not where you are"],
  ["DAWN TAX", "the orchid loses $2/s after midnight; patience is priced"],
  ["BANK vs CARRY", "bank $240 safe, or carry $480 and lose all if caught"],
  ["BLIND DASH", "dashing gravel unseen-by-eye is still heard: EV about -$312"],
];
export function medalsFor(run) {
  const m = [];
  if (run.maxWary <= 40) m.push("UNHEARD");
  if (run.banked >= 400) m.push("RICH");
  if (run.secondsLeft >= 60) m.push("DAWN-FAST");
  return m;
}
export function gradeFor(medalCount) {
  return medalCount >= 3 ? "S" : medalCount === 2 ? "A" : medalCount === 1 ? "B" : "C";
}
