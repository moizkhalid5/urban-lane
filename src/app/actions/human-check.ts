"use server";

import { issueChallenge } from "@/lib/bot-check";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/** A fresh signed puzzle for the invisible form check (lib/bot-check). */
export async function getHumanCheck(): Promise<string> {
  // Generous: a person opens a handful of forms; this only stops a script hoarding puzzles.
  if (!rateLimit(await clientKey("human-check"), 120, 15 * 60 * 1000).ok) return "";
  return issueChallenge();
}
