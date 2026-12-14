// Writes canvas/raw/api-dump.scrubbed.json from canvas/raw/api-dump.json (which stays out of git):
// drops every user/participant/author/grade/submission field and the student's ids.
// Usage: bun tools/scrub.ts <student-canvas-id>
const sid = process.argv[2];
const D = JSON.parse(await Bun.file("canvas/raw/api-dump.json").text());
delete D.enrollment_grades; delete D.submissions;
for (const q of Object.values<any>(D.quiz_detail || {})) delete q.submissions;
const DROP = new Set(["participants","user","users","author","user_id","user_name","display_name","avatar_image_url","editor_id","last_edited_by","submission","grades","score","grade","entered_score","entered_grade","rubric_assessment","submission_history","submission_comments","anonymous_id","pronouns","current_user","permissions","read_state","unread_count","subscribed"]);
const walk = (o: any): any => { if (Array.isArray(o)) return o.map(walk); if (o && typeof o === "object") { for (const k of Object.keys(o)) { if (DROP.has(k)) delete o[k]; else o[k] = walk(o[k]); } return o; } return o; };
let s = JSON.stringify(walk(D));
if (sid) s = s.split(sid).join("[student]");
await Bun.write("canvas/raw/api-dump.scrubbed.json", s);
console.log("scrubbed bytes", s.length);
