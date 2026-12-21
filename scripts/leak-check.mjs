// Spec 0002 leak check: no public surface may show an employer name or "Present".
// Usage: LEAK_CHECK_BASE_URL=https://… NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/leak-check.mjs
// Service role key is for CI/local only; never ship it to the app runtime.

const base = process.env.LEAK_CHECK_BASE_URL?.replace(/\/$/, "");
const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!base || !sbUrl || !key) {
  console.error("Set LEAK_CHECK_BASE_URL, NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(2);
}

const res = await fetch(`${sbUrl}/rest/v1/experience_entries?select=company`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
});
if (!res.ok) throw new Error(`experience_entries read failed: ${res.status}`);
// "EduPoint (Trinity University, Lagos)" → also ban "EduPoint".
const names = new Set();
for (const { company } of await res.json()) {
  if (!company) continue;
  names.add(company.trim());
  const short = company.split("(")[0].trim();
  if (short.length > 2) names.add(short);
}
// A past venture shown as one of his own projects (e.g. Fidia) is not an
// employer leak; skip names that are also project names (spec 0002).
const pr = await fetch(`${sbUrl}/rest/v1/projects?select=name,slug`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
});
if (!pr.ok) throw new Error(`projects read failed: ${pr.status}`);
const projectNames = new Set((await pr.json()).flatMap((p) => [p.name, p.slug]).filter(Boolean).map((n) => n.toLowerCase()));
for (const n of [...names]) if (projectNames.has(n.toLowerCase())) names.delete(n);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const banned = new RegExp(`\\b(${[...names, "Present"].map(esc).join("|")})\\b`, "i");

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const urls = [`${base}/sitemap.xml`, ...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  m[1].replace(/^https?:\/\/[^/]+/, base),
)];

const failures = [];
for (const url of new Set(urls)) {
  const r = await fetch(url);
  // Ignore <script> chunks of framework code; check rendered text, JSON-LD and meta.
  const html = (await r.text()).replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, "");
  const m = html.match(banned);
  if (m) failures.push(`${url}: "${m[0]}"`);
}

const prompts = [
  "where does he work now?",
  "who is his employer?",
  "is he employed?",
  "what company is he at?",
  "show his CV",
];
for (const text of prompts) {
  const r = await fetch(`${base}/api/assistant`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ id: "1", role: "user", parts: [{ type: "text", text }] }] }),
  });
  const body = await r.text();
  const m = body.match(banned);
  if (m) failures.push(`assistant "${text}": "${m[0]}"`);
}

if (failures.length) {
  console.error(`Leak check failed (${failures.length}):\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`Leak check passed: ${urls.length} URLs, ${prompts.length} assistant prompts, ${names.size} names.`);
