import "server-only";
import { updateTag } from "next/cache";

export const TAGS = {
  catalog: "catalog",
  clients: "clients",
  testimonials: "testimonials",
  settings: "settings",
  hero: "hero",
} as const;

export type PublicTag = keyof typeof TAGS;

/** Expires public cache tags so admin edits are live on the next request. Server Actions only. */
export function refreshPublic(...tags: PublicTag[]) {
  for (const tag of tags) updateTag(TAGS[tag]);
}
