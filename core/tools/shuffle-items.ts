// Builds core/items.json from the generated items (generated-items.ts) and the
// course's own quiz items (canvas/quizzes/quiz-items.json), then shuffles choices
// with a fixed seed. 4-choice items get a balanced spread of answer letters.
// Run: bun core/tools/shuffle-items.ts
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { RAW, SRC } from "./generated-items";
import { ADD, REPLACE } from "./scenario-items";

const REPO = resolve(import.meta.dir, "../..");
const QUIZ_DIR = "canvas/quizzes";
const QUIZ_JSON = join(QUIZ_DIR, "quiz-items.json");
const OUT = join(REPO, "core/items.json");
const SEED = 250_2026;

export interface Item {
  id: string; module: string; concept: string; type: "mc" | "tf";
  stem: string; choices: string[]; answer: string; why: string;
  source: string; origin: "course-quiz" | "generated";
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(SEED);
function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const LETTERS = "ABCDEFGH";

// ---------- course quiz items ----------
interface QuizItem {
  quiz: string; q: number; stem: string; choices: string[];
  correct_index: number | number[] | null; correct_text: string | null; feedback: string | null;
}

export function quizModule(quiz: string): string {
  const m = quiz.match(/^(?:Module|Quiz)-(\d+)/i);
  if (m) return "M" + m[1].padStart(2, "0");
  if (/midterm/i.test(quiz)) return "MID";
  return "M00";
}

function quizSourceFile(quiz: string): string {
  const files = existsSync(join(REPO, QUIZ_DIR)) ? readdirSync(join(REPO, QUIZ_DIR)).filter((f) => f.endsWith(".md")) : [];
  const m = quiz.match(/^(Module|Quiz)-(\d+)-/i);
  const prefix = m ? `${m[1]}-${m[2]}-`.toLowerCase() : quiz.toLowerCase().slice(0, 7);
  const hit = files.find((f) => f.toLowerCase().startsWith(prefix));
  return hit ? join(QUIZ_DIR, hit) : QUIZ_JSON;
}

export const cleanChoice = (s: string) => s.replace(/^Selected Answer,\s*/i, "").trim();

// Teaching-team correction (announcement 2026-11-10): Module 9 Q9 key is
// "therapeutic (or, rehabilitation) intervention".
export function correctIndexFor(x: QuizItem): number | null {
  if (/^Module-9/i.test(x.quiz) && x.q === 9) {
    const i = x.choices.findIndex((c) => /therapeutic|rehabilitation/i.test(c));
    return i >= 0 ? i : null;
  }
  return typeof x.correct_index === "number" ? x.correct_index : null;
}

const STEM_FIX: Record<string, string> = {
  // The 2x2 table was in an image; numbers taken from the quiz feedback.
  "Module-4-Epidemiology-Basics#5":
    "Calculate the relative risk of low birthweight for smoking during pregnancy. Smokers: 19 of 158 babies had low birthweight. Non-smokers: 53 of 842 babies had low birthweight.",
};
const WHY_FIX: Record<string, string> = {
  "Module-4-Epidemiology-Basics#5":
    "Risk in smokers = 19/158 = 0.120; risk in non-smokers = 53/842 = 0.063; RR = 0.120/0.063 = 1.9 (Module 4 quiz feedback).",
  "Module-9-Health-Intervention-Design#9":
    "The teaching team corrected this key: the answer is \"therapeutic (or, rehabilitation) intervention\" (announcement Nov 10).",
};

const CONCEPTS: [RegExp, string][] = [
  [/colonial medicine/i, "colonial medicine"],
  [/eradicat/i, "eradication vs control"],
  [/vertical/i, "vertical vs horizontal programs"],
  [/supremacy/i, "white supremacy in global health"],
  [/decoloni|headquarters/i, "decolonizing global health"],
  [/WASH stand/i, "WASH definition"],
  [/oral rehydration|ORT/i, "oral rehydration therapy"],
  [/improved water source/i, "water quality vs access"],
  [/Guatemala.*(promoter|zinc|lesson)|community health project/i, "Guatemala WASH case"],
  [/One Health/i, "One Health"],
  [/counterfactual/i, "counterfactual simulation"],
  [/water insecurity/i, "broader effects of poor WASH"],
  [/process evaluation/i, "process evaluation"],
  [/pre-eclampsia|childbirth/i, "maternal mortality causes"],
  [/maternal mortality ratio/i, "maternal mortality ratio"],
  [/Black maternal/i, "Black maternal mortality"],
  [/public health issue/i, "women's health as public health"],
  [/home birth|indigenous women/i, "culturally respectful maternal care"],
  [/gender/i, "gender and health"],
  [/co-design/i, "community co-design"],
  [/barriers in women/i, "barriers to women's health"],
  [/PRECEDE/i, "PRECEDE-PROCEED model"],
  [/Redefining global health-care delivery|Kim and colleagues/i, "Kim, Farmer and Porter delivery model"],
  [/Chapter 43|therapeutic interventions/i, "preventive vs therapeutic interventions"],
  [/vaccination program/i, "preventive vs therapeutic interventions"],
  [/HIV\/AIDS in the African|complex/i, "complex interventions"],
  [/Taru|radio drama/i, "health education/behavior change"],
  [/ethics and morals/i, "morals vs ethics"],
  [/World War II/i, "history of research ethics"],
  [/respect for persons/i, "respect for persons"],
  [/justice/i, "justice principle"],
  [/beneficence/i, "beneficence"],
  [/approved by/i, "research ethics review"],
  [/ethical guidelines/i, "ethics in practice"],
  [/structural violence/i, "structural violence"],
  [/ethical concern/i, "power in global health research"],
  [/sharing of data|patents/i, "data and benefit sharing"],
  [/largest source of funding/i, "sources of global health funding"],
  [/brain drain|trained health staff/i, "brain drain"],
  [/challenge identified in global health financing/i, "fragmentation"],
  [/donor spending/i, "trends in donor spending"],
  [/Mozambique|Pfeiffer/i, "NGOs and the aid system"],
  [/same amount of health funding/i, "equity vs equality"],
  [/out-of-pocket/i, "out-of-pocket spending"],
  [/Global Fund/i, "multilateral financing"],
  [/sustainability of donor/i, "sustainability of donor funding"],
  [/social ecological model/i, "social ecological model"],
  [/Universal Declaration/i, "UDHR and the right to health"],
  [/constitutions/i, "right to health in constitutions"],
  [/right to health/i, "right to health"],
  [/Wilkinson and Marmot/i, "social determinants of health"],
  [/social determinants/i, "social determinants of health"],
  [/socioeconomic gradient/i, "socioeconomic gradient"],
  [/race/i, "race as a social construct"],
  [/seasonal income/i, "economic stability"],
  [/leading causes of death/i, "leading causes of death"],
  [/purpose of epidemiology/i, "definition of epidemiology"],
  [/Noncommunicable/i, "noncommunicable diseases"],
  [/relative risk/i, "relative risk"],
  [/Time, person, and place/i, "descriptive epidemiology"],
  [/Counting is Complicated|Oni-Orisan/i, "politics of health metrics"],
  [/randomized control/i, "study designs"],
  [/health loss|DALY/i, "DALYs"],
  [/Euro|currency/i, "comparing economies"],
  [/17 targets|Sustainable Development/i, "Sustainable Development Goals"],
  [/ethnomedicine|Biomedicine/i, "biomedicine as ethnomedicine"],
  [/CORE country/i, "world-systems core and periphery"],
  [/Universal Health Coverage/i, "universal health coverage"],
  [/eradicated/i, "smallpox eradication"],
];
export function conceptFor(stem: string, quiz: string): string {
  for (const [re, c] of CONCEPTS) if (re.test(stem)) return c;
  return quiz.replace(/^(Module|Quiz)-\d+-/i, "").replace(/-/g, " ").toLowerCase();
}

function cleanFeedback(f: string | null): string | null {
  if (!f) return null;
  if (/Unexpected text node|<math/i.test(f)) return null;
  const t = f.replace(/\s+/g, " ").trim();
  return t.length > 0 && t.length <= 400 ? t : null;
}

const FIXED_ORDER = /^(all|none|both) of (the above|these)$/i;

function buildQuizItems(): { items: Item[]; skipped: string[] } {
  const path = join(REPO, QUIZ_JSON);
  if (!existsSync(path)) return { items: [], skipped: ["quiz-items.json not found"] };
  const raw: QuizItem[] = JSON.parse(readFileSync(path, "utf8"));
  const items: Item[] = [];
  const skipped: string[] = [];
  for (const x of raw) {
    const key = `${x.quiz}#${x.q}`;
    if (Array.isArray(x.correct_index)) { skipped.push(`${key} (select-all, no single key)`); continue; }
    const ci = correctIndexFor(x);
    if (ci === null) { skipped.push(`${key} (no captured key)`); continue; }
    const choices = x.choices.map(cleanChoice);
    if (choices.some((c) => c === "")) { skipped.push(`${key} (blank choice text, likely an image)`); continue; }
    const isTF = choices.length === 2 && choices[0] === "True" && choices[1] === "False";
    const mod = quizModule(x.quiz);
    const correctText = choices[ci];
    const why = WHY_FIX[key] ?? cleanFeedback(x.feedback) ?? `Course quiz key: "${correctText}" (${x.quiz.replace(/-/g, " ")}, Q${x.q}).`;
    items.push({
      id: `PQ-${mod}-${String(x.q).padStart(2, "0")}`,
      module: mod,
      concept: conceptFor(x.stem, x.quiz),
      type: isTF ? "tf" : "mc",
      stem: STEM_FIX[key] ?? x.stem.trim(),
      choices, // placed below
      answer: LETTERS[ci],
      why,
      source: quizSourceFile(x.quiz),
      origin: "course-quiz",
    });
  }
  return { items, skipped };
}

// ---------- generated items ----------
function buildGenerated(): Item[] {
  const replaced = new Map(REPLACE.map((r) => [r.id, r]));
  const unknown = REPLACE.filter((r) => !RAW.some((x) => x.id === r.id)).map((r) => r.id);
  if (unknown.length) throw new Error(`REPLACE ids not in RAW: ${unknown.join(", ")}`);
  return [...RAW.map((r) => replaced.get(r.id) ?? r), ...ADD].map((r) => {
    const mod = r.id.match(/^G-(M\d\d)-/)![1];
    const choices = r.type === "tf" ? ["True", "False"] : [r.correct, ...r.wrong];
    return {
      id: r.id, module: mod, concept: r.concept, type: r.type, stem: r.stem,
      choices, answer: r.type === "tf" ? (r.correct === "True" ? "A" : "B") : "A",
      why: r.why, source: SRC[r.src], origin: "generated",
    };
  });
}

// ---------- placement ----------
function place(items: Item[]): Item[] {
  const sorted = items.slice().sort((a, b) => a.id.localeCompare(b.id));
  const four = sorted.filter((it) => it.type === "mc" && it.choices.length === 4 && !it.choices.some((c) => FIXED_ORDER.test(c)));
  const targets = shuffle(Array.from({ length: four.length }, (_, i) => i % 4));
  four.forEach((it, k) => {
    const ci = LETTERS.indexOf(it.answer);
    const correct = it.choices[ci];
    const others = shuffle(it.choices.filter((_, i) => i !== ci));
    const t = targets[k];
    it.choices = [...others.slice(0, t), correct, ...others.slice(t)];
    it.answer = LETTERS[t];
  });
  for (const it of sorted) {
    if (four.includes(it) || it.type === "tf") continue;
    if (it.choices.some((c) => FIXED_ORDER.test(c))) continue; // keep course order when a choice refers to the others
    const correct = it.choices[LETTERS.indexOf(it.answer)];
    it.choices = shuffle(it.choices);
    it.answer = LETTERS[it.choices.indexOf(correct)];
  }
  return sorted;
}

if (import.meta.main) {
  const gen = buildGenerated();
  const { items: pq, skipped } = buildQuizItems();
  const all = place([...pq, ...gen]);
  const order = (m: string) => (m === "MID" ? 0 : Number(m.slice(1)));
  all.sort((a, b) => order(a.module) - order(b.module) || a.origin.localeCompare(b.origin) || a.id.localeCompare(b.id));
  writeFileSync(OUT, JSON.stringify(all, null, 2) + "\n");
  console.log(`wrote ${all.length} items (${pq.length} course-quiz, ${gen.length} generated) to core/items.json, seed ${SEED}`);
  if (skipped.length) console.log(`skipped ${skipped.length} quiz items:\n  ` + skipped.join("\n  "));
}
