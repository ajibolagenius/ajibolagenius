/** "2026-05-20" → "20 May 2026"; anything unparseable is shown as stored. */
export function formatNoteDate(d: string) {
  const t = new Date(d);
  return Number.isNaN(t.getTime())
    ? d
    : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
