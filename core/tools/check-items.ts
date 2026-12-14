// Validates core/items.json and prints the answer-letter spread.
// Exits 1 on any validation error. Run: bun core/tools/check-items.ts
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { cleanChoice, correctIndexFor, quizModule } from "./shuffle-items";

const REPO = resolve(import.meta.dir, "../..");
const ITEMS = join(REPO, "core/items.json");
const QUIZ = join(REPO, "canvas/quizzes/quiz-items.json");
const LETTERS = "ABCDEFGH";
// The final covers Modules 4-13 only (EXAM-CUES.md). Generated items stay in that
// scope; course-quiz items from M02/M03 may remain.
const FLOOR: Record<string, number> = {};
for (let m = 4; m <= 13; m++) FLOOR["M" + String(m).padStart(2, "0")] = 8;

const errors: string[] = [];
const err = (id: string, msg: string) => errors.push(`${id}: ${msg}`);

if (!existsSync(ITEMS)) { console.error("core/items.json not found"); process.exit(1); }
const items: any[] = JSON.parse(readFileSync(ITEMS, "utf8"));
if (!Array.isArray(items)) { console.error("items.json is not an array"); process.exit(1); }

const quiz: any[] = existsSync(QUIZ) ? JSON.parse(readFileSync(QUIZ, "utf8")) : [];
const seen = new Set<string>();
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

for (const [i, it] of items.entries()) {
  const id = typeof it.id === "string" ? it.id : `#${i}`;
  for (const f of ["id", "module", "concept", "type", "stem", "answer", "why", "source", "origin"])
    if (typeof it[f] !== "string" || it[f].trim() === "") err(id, `missing or empty field "${f}"`);
  if (!Array.isArray(it.choices) || it.choices.length < 2) { err(id, "choices must be an array of 2+"); continue; }
  if (it.choices.some((c: unknown) => typeof c !== "string" || c.trim() === "")) err(id, "empty choice");

  if (seen.has(id)) err(id, "duplicate id"); seen.add(id);
  if (!/^(PQ|G)-(M\d\d|MID)-\d\d$/.test(id)) err(id, "id format should be PQ-M05-03 or G-M12-07");
  if (!/^(M\d\d|MID)$/.test(it.module)) err(id, `bad module "${it.module}"`);
  if (!id.includes(`-${it.module}-`)) err(id, `module "${it.module}" does not match id`);
  if (!["mc", "tf"].includes(it.type)) err(id, `bad type "${it.type}"`);
  if (!["course-quiz", "generated"].includes(it.origin)) err(id, `bad origin "${it.origin}"`);
  if (id.startsWith("PQ-") !== (it.origin === "course-quiz")) err(id, "id prefix does not match origin");
  if (it.origin === "generated" && !(it.module in FLOOR)) err(id, `generated item outside final scope (M04-M13): ${it.module}`);

  const idx = LETTERS.indexOf(it.answer);
  if (it.answer.length !== 1 || idx < 0 || idx >= it.choices.length) err(id, `answer "${it.answer}" out of range for ${it.choices.length} choices`);
  if (it.type === "tf" && !(it.choices.length === 2 && it.choices[0] === "True" && it.choices[1] === "False"))
    err(id, 'tf items need choices ["True","False"]');

  const normed = it.choices.map((c: string) => norm(String(c)));
  if (new Set(normed).size !== normed.length) err(id, "duplicate choices");
  if (it.origin === "generated" && normed.some((c: string) => /^(all|none) of (the above|these)/.test(c)))
    err(id, 'generated items may not use "all/none of the above"');
  if (typeof it.source === "string" && !existsSync(join(REPO, it.source))) err(id, `source file not found: ${it.source}`);
  // Recordings and transcripts are out of scope.
  if (typeof it.source === "string" && /^transcripts\//.test(it.source)) err(id, "source points into transcripts/, which is out of scope");

  // course-quiz items must carry the captured key
  if (it.origin === "course-quiz") {
    const m = id.match(/^PQ-(M\d\d|MID)-(\d\d)$/);
    const q = m ? quiz.filter((x) => quizModule(x.quiz) === m[1] && x.q === Number(m[2])) : [];
    if (q.length !== 1) err(id, `cannot match to exactly one captured quiz item (found ${q.length})`);
    else {
      const ci = correctIndexFor(q[0]);
      if (ci === null) err(id, "captured quiz item has no single key");
      else if (cleanChoice(q[0].choices[ci]) !== it.choices[idx]) err(id, `answer "${it.choices[idx]}" does not match captured key "${cleanChoice(q[0].choices[ci])}"`);
    }
  }
}

// counts
const byMod: Record<string, { gen: number; pq: number }> = {};
for (const it of items) {
  byMod[it.module] ??= { gen: 0, pq: 0 };
  it.origin === "generated" ? byMod[it.module].gen++ : byMod[it.module].pq++;
}
for (const [m, floor] of Object.entries(FLOOR)) {
  const n = byMod[m]?.gen ?? 0;
  if (n < floor) err(m, `only ${n} generated items, floor is ${floor}`);
}

const four = items.filter((it) => it.type === "mc" && Array.isArray(it.choices) && it.choices.length === 4);
const dist: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
for (const it of four) if (it.answer in dist) dist[it.answer]++;

console.log(`items: ${items.length} (generated ${items.filter((i) => i.origin === "generated").length}, course-quiz ${items.filter((i) => i.origin === "course-quiz").length})`);
console.log("module  generated  course-quiz");
for (const m of Object.keys(byMod).sort()) console.log(`${m.padEnd(7)} ${String(byMod[m].gen).padStart(9)}  ${String(byMod[m].pq).padStart(11)}`);
console.log(`\nanswer letters, 4-choice mc items (n=${four.length}):`);
for (const L of "ABCD") {
  const pct = four.length ? (100 * dist[L]) / four.length : 0;
  console.log(`  ${L}: ${String(dist[L]).padStart(3)}  ${pct.toFixed(1)}%`);
  if (four.length && (pct < 20 || pct > 30)) err("distribution", `letter ${L} at ${pct.toFixed(1)}%, outside 20-30%`);
}
const tf = items.filter((i) => i.type === "tf");
console.log(`true/false items: ${tf.length} (True ${tf.filter((i) => i.answer === "A").length}, False ${tf.filter((i) => i.answer === "B").length})`);

if (errors.length) {
  console.error(`\n${errors.length} error(s):\n  ` + errors.join("\n  "));
  process.exit(1);
}
console.log("\nOK: all checks passed");
