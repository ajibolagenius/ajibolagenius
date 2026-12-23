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
} as const;

export type QuestId = keyof typeof QUESTS;
const IDS = Object.keys(QUESTS) as QuestId[];
/** One key per quest, so two tabs finishing different quests can't overwrite each other. */
const key = (id: QuestId) => `play-quest:${id}`;
export const PLAY_EVENT = "play:progress";

/** Completions this session, kept even when storage is blocked. */
const session = new Set<QuestId>();

export function questsDone(): QuestId[] {
  return IDS.filter((id) => {
    if (session.has(id)) return true;
    try {
      return localStorage.getItem(key(id)) === "1";
    } catch {
      return false;
    }
  });
}

export function quest(id: QuestId) {
  if (questsDone().includes(id)) return;
  session.add(id);
  try {
    localStorage.setItem(key(id), "1");
  } catch {
    // storage blocked: `session` keeps the completion for this page load
  }
  toast.info(QUESTS[id], { description: `Quest ${questsDone().length} of ${IDS.length}` });
  window.dispatchEvent(new Event(PLAY_EVENT));
}
