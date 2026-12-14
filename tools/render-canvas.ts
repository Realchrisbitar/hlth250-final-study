// Renders canvas/raw/api-dump.json into readable markdown under canvas/.
// Usage: bun tools/render-canvas.ts   (run from repo root)
import { mkdirSync, writeFileSync } from "fs";
const root = process.cwd();
const D = JSON.parse(await Bun.file(`${root}/canvas/raw/api-dump.json`).text());
const base = "https://canvas.emory.edu/courses/165062";
const slug = (s: string) => (s || "untitled").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 70);
const tmp = `${root}/canvas/.tmp.html`;
async function md(html: string): Promise<string> {
  if (!html) return "";
  writeFileSync(tmp, html);
  const p = Bun.spawnSync(["pandoc", "-f", "html", "-t", "gfm", "--wrap=none", tmp]);
  return p.stdout.toString();
}
const out = (dir: string, name: string, body: string) => { mkdirSync(`${root}/canvas/${dir}`, { recursive: true }); writeFileSync(`${root}/canvas/${dir}/${name}`, body); };
const links: Record<string, Set<string>> = {};
const grab = (html: string, src: string) => { for (const m of (html || "").matchAll(/(?:href|src)="([^"]+)"/g)) { (links[m[1]] ??= new Set()).add(src); } };

// syllabus + front page
out("", "syllabus.md", `# Syllabus (Canvas syllabus tab)\n\nSource: ${base}/assignments/syllabus\n\n${await md(D.course.syllabus_body)}`); grab(D.course.syllabus_body, "syllabus");
// pages
for (const p of D.pages) { const b = D.page_bodies[p.url]; grab(b.body, `pages/${p.url}`);
  out("pages", `${slug(p.title)}.md`, `# ${p.title}\n\nSource: ${base}/pages/${p.url}\nUpdated: ${b.updated_at}\n\n${await md(b.body)}`); }
// modules
let mods = "# Modules\n\n";
for (const m of D.modules) { mods += `## ${m.position}. ${m.name}\n\n`; for (const it of m.items || []) mods += `- [${it.type}] ${it.title}${it.external_url ? " — " + it.external_url : ""}${it.html_url ? ` (${it.html_url})` : ""}\n`; mods += "\n"; }
out("", "modules.md", mods);
// assignments
for (const a of D.assignments) { grab(a.description, `assignments/${a.id}`);
  const s = D.submissions[a.id] || {}; const rub = (a.rubric || []).map((r: any) => `- **${r.description}** (${r.points} pts): ${r.long_description || ""}\n${(r.ratings || []).map((x: any) => `  - ${x.description} (${x.points}): ${x.long_description || ""}`).join("\n")}`).join("\n");
  const comments = (s.submission_comments || []).map((c: any) => `- ${c.created_at?.slice(0, 10)}: ${c.comment}`).join("\n");
  out("assignments", `${slug(a.name)}.md`, `# ${a.name}\n\nSource: ${base}/assignments/${a.id}\nDue: ${a.due_at || "none"} | Points: ${a.points_possible} | Group id: ${a.assignment_group_id} | Types: ${(a.submission_types || []).join(", ")}\n\n## Description\n\n${await md(a.description)}\n\n## Rubric\n\n${rub || "none"}\n\n## Feedback comments\n\n${comments || "none"}\n`); }
// assignment groups
out("", "grading-weights.md", `# Assignment groups and weights\n\nSource: ${base}/assignments\n\n| Group | Weight | Assignments |\n|---|---|---|\n` + D.assignment_groups.map((g: any) => `| ${g.name} | ${g.group_weight}% | ${(g.assignments || []).map((a: any) => a.name).join("; ")} |`).join("\n") + "\n");
// discussions + announcements
const disc = async (d: any, dir: string) => { grab(d.message, `${dir}/${d.id}`); const v = D.discussion_views[d.id];
  const ent = (v && v.view) ? v.view.map((e: any) => `### Reply ${e.id} (${e.created_at?.slice(0, 10)})\n\n${e.message ? "" : ""}`) : [];
  let replies = ""; if (v && v.view) for (const e of v.view) { replies += `### Reply (${e.created_at?.slice(0, 10)})\n\n${await md(e.message || "")}\n`; for (const r of e.replies || []) replies += `#### Response\n\n${await md(r.message || "")}\n`; }
  out(dir, `${(d.posted_at || "").slice(0, 10)}_${slug(d.title)}.md`, `# ${d.title}\n\nSource: ${d.html_url}\nPosted: ${d.posted_at}\n\n${await md(d.message)}\n\n## Replies\n\n${replies || "none visible"}\n`); };
for (const d of D.discussions) await disc(d, "discussions");
for (const d of D.announcements) await disc(d, "announcements");
// link inventory
writeFileSync(`${root}/canvas/raw/links.json`, JSON.stringify(Object.fromEntries(Object.entries(links).map(([k, v]) => [k, [...v]])), null, 1));
Bun.spawnSync(["rm", "-f", tmp]);
console.log("links", Object.keys(links).length);
