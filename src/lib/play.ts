"use client";

import { toast } from "@/lib/toast";

/** The play layer: small quests for people who explore. Progress lives in this browser only. */
export const QUESTS = {
  "case-study": "Opened a case study",
  note: "Read a note",
  lab: "Visited the lab",
  palette: "Found the command palette",
  toy: "Flicked the 404",
  message: "Sent a message",
  snow: "Winter collector",
} as const;

export type QuestId = keyof typeof QUESTS;
const KEY = "play-quests";
export const PLAY_EVENT = "play:progress";

export function questsDone(): QuestId[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function quest(id: QuestId) {
  const done = questsDone();
  if (done.includes(id)) return;
  done.push(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(done));
  } catch {
    // storage blocked: the toast still shows, progress just won't persist
  }
  const total = Object.keys(QUESTS).length;
  toast.info(QUESTS[id], { description: `Quest ${done.length} of ${total}` });
  window.dispatchEvent(new Event(PLAY_EVENT));
}
