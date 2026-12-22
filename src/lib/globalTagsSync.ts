import { supabase } from "@/integrations/supabase/client";
import { db } from "./DexieDB";

const KEY = "jejakbaca_global_tags";

function tagKey(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, " ");
}

function titleCaseTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase());
}

const CANONICAL_ALIASES: Record<string, string> = {
  "orphan": "Orphan",
  "orphans": "Orphan",
  "orphan protagonist": "Orphan Protagonist",
  "orphan protagonists": "Orphan Protagonist",
  "orphan child": "Orphan Protagonist",
  "orphan children": "Orphan Protagonist",
  "villainess": "Villainess",
  "villainesses": "Villainess",
  "female lead": "Female Lead",
  "fl": "Female Lead",
  "male lead": "Male Lead",
  "ml": "Male Lead",
};

function canonicalTag(tag: string): string {
  const key = tagKey(tag);
  if (!key) return "";
  if (CANONICAL_ALIASES[key]) return CANONICAL_ALIASES[key];
  return titleCaseTag(key);
}

function canonicalTags(tags: string[]): string[] {
  const map = new Map<string, string>();
  for (const t of tags || []) {
    const c = canonicalTag(t);
    if (!c) continue;
    map.set(tagKey(c), c);
  }
  return [...map.values()].sort((a, b) => a.localeCompare(b));
}

function getLocalTags(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? canonicalTags(raw) : [];
  } catch {
    return [];
  }
}

function setLocalTags(tags: string[]) {
  localStorage.setItem(KEY, JSON.stringify(canonicalTags(tags)));
}

// ================= SYNC =================

export async function pullGlobalTags(): Promise<string[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return getLocalTags();

  const { data } = await supabase
    .from("profiles")
    .select("global_tags")
    .eq("user_id", user.id)
    .single();

  const remote: string[] = data?.global_tags ?? [];
  const local = getLocalTags();
  const merged = canonicalTags([...remote, ...local]);

  setLocalTags(merged);

  if (merged.length !== remote.length) {
    await pushGlobalTags(merged);
  }
  return merged;
}

export async function pushGlobalTags(tags: string[]) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const clean = canonicalTags(tags);
  await supabase.from("profiles").update({ global_tags: clean }).eq("user_id", user.id);
}

export async function migrateStoryTagsToGlobalTags() {
  const stories = await db.stories.toArray();

  const localTags = getLocalTags();
  const storyTags = stories.flatMap(story => story.tags ?? []);

  const tags = canonicalTags([...localTags, ...storyTags]);

  setLocalTags(tags);
  await pushGlobalTags(tags);

  console.log("✅ Migrated tags:", tags.length);
  return tags;
}

export async function syncCurrentGlobalTagsToCloud() {
  const tags = getLocalTags();
  console.log("Pushing tags:", tags.length);
  await pushGlobalTags(tags);
  console.log("Done");
}