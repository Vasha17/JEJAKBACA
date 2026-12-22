export type StoryStatus = "reading" | "completed" | "on-hold" | "dropped" | "plan-to-read" | "re-reading" | "hiatus";

export interface Bookmark {
  id: string;
  chapter: number;
  note: string;
  createdAt: string;
  updatedAt: string;
  isHidden?: boolean;
}

export interface ReadingSource {
  id: string;
  name: string;
  url: string;
  currentChapter: number;
  language: string; // e.g. "EN", "ID", "KR"
  lastOpenedAt: string;
  updatedAt: string;
}

export interface StoryNote {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  type: "link" | "image";
  url: string;
  label: string;
  createdAt: string;
}

// === Story Relationships ===
export type RelationType = "prequel" | "sequel" | "spin-off" | "side-story" | "adaptation" | "related";
export interface StoryRelation {
  id: string;
  targetStoryId: string;
  relationType: RelationType;
}

// === Version History ===
export interface HistoryEntry {
  id: string;
  field: string; // "rating" | "notes" | "status" etc.
  oldValue: any;
  newValue: any;
  timestamp: string;
}

export interface Story {
  lastComicUpdateAt?: string;
  orderIndex?: number;
  totalChapters?: any;
  type?: any;
  id: string;
  title: string;
  altTitle: string;
  author: string;
  status: StoryStatus;
  rating: number; // 1-10
  whereToRead?: string;  
  tags: string[];
  currentChapter: number;
  chapterUpdatedAt: string;
  updatedAt: string;
  cloudUpdatedAt?: string;
  synopsis: string;
  notes: StoryNote[];
  bookmarks: Bookmark[];
  sources: ReadingSource[];
  media: MediaItem[];
  coverUrl: string;
  headerUrl: string;
  createdAt: string;
  lists: string[];
  originCountry?: string; 
  relations: StoryRelation[];
  history: HistoryEntry[];
  genres?: string[];
  hidden?: boolean; 
  demographic?: string;  
}


export function createId(): string {
  if (typeof crypto !== "undefined") {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

    if (typeof crypto.getRandomValues === "function") {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0"));
      return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
    }
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, char => {
    const random = Math.floor(Math.random() * 16);
    return (char === "x" ? random : (random & 0x3) | 0x8).toString(16);
  });
}

export const DEFAULT_LISTS: string[] = [];

export function tagKey(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, " ");
}

export function titleCaseTag(tag: string): string {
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
  "orphaned protagonist": "Orphan Protagonist",      // ← TAMBAH
  "orphaned protagonists": "Orphan Protagonist",     // ← TAMBAH
  "orphan child": "Orphan Protagonist",
  "orphan children": "Orphan Protagonist",


  "villainess": "Villainess",
  "villainesses": "Villainess",
  "female lead": "Female Lead",
  "fl": "Female Lead",
  "male lead": "Male Lead",
  "ml": "Male Lead",
};

export function canonicalTag(tag: string): string {
  const key = tagKey(tag);
  if (!key) return "";
  if (CANONICAL_ALIASES[key]) return CANONICAL_ALIASES[key];
  return titleCaseTag(key);
}

export function canonicalTags(tags: string[]): string[] {
  const map = new Map<string, string>();
  for (const t of tags || []) {
    const c = canonicalTag(t);
    if (!c) continue;
    map.set(tagKey(c), c);
  }
  return [...map.values()].sort((a, b) => a.localeCompare(b));
}

// Global tags persist across stories
const GLOBAL_TAGS_KEY = "jejakbaca_global_tags";

import { pushGlobalTags } from "./globalTagsSync";

export function getGlobalTags(): string[] {
  try {
    const data = localStorage.getItem(GLOBAL_TAGS_KEY);
    const arr = data ? JSON.parse(data) : [];
    return Array.isArray(arr) ? canonicalTags(arr) : [];
  } catch {
    return [];
  }
}

export function saveGlobalTag(tag: string) {
  const canonical = canonicalTag(tag);
  if (!canonical) return;
  const tags = getGlobalTags();
  if (!tags.some(t => tagKey(t) === tagKey(canonical))) {
    const sorted = canonicalTags([...tags, canonical]);
    localStorage.setItem(GLOBAL_TAGS_KEY, JSON.stringify(sorted));
    pushGlobalTags(sorted);
  }
}

/** Merge banyak tag sekaligus (dipakai setelah Generate Tags) */
export function saveGlobalTags(tags: string[]) {
  const clean = canonicalTags(tags);
  if (clean.length === 0) return;
  const merged = canonicalTags([...getGlobalTags(), ...clean]);
  localStorage.setItem(GLOBAL_TAGS_KEY, JSON.stringify(merged));
  pushGlobalTags(merged);
}

// Remove a single global tag (case-insensitive)
export function removeGlobalTag(tag: string) {
  try {
    const existing = getGlobalTags();
    const key = tagKey(tag);
    const filtered = existing.filter(t => tagKey(t) !== key);

    localStorage.setItem(GLOBAL_TAGS_KEY, JSON.stringify(filtered));
    pushGlobalTags(filtered);
  } catch {
    // noop
  }
}

// Remove multiple global tags at once (case-insensitive)
export function removeGlobalTags(tagsToRemove: string[]) {
  try {
    const removeSet = new Set(tagsToRemove.map(t => tagKey(t)));

    const filtered = getGlobalTags().filter(
      t => !removeSet.has(tagKey(t))
    );

    localStorage.setItem(GLOBAL_TAGS_KEY, JSON.stringify(filtered));
    pushGlobalTags(filtered);
  } catch {
    // noop
  }
}

// Global custom lists
const CUSTOM_LISTS_KEY = "jejakbaca_custom_lists";

export function getCustomLists(): string[] {
  try {
    const data = localStorage.getItem(CUSTOM_LISTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCustomList(list: string) {
  const lists = getCustomLists();
  if (!lists.includes(list)) {
    lists.push(list);
    localStorage.setItem(CUSTOM_LISTS_KEY, JSON.stringify(lists));
  }
}

export function createStory(partial: Partial<Story> & Pick<Story, "title">): Story {
  const now = new Date().toISOString();

  return {
    id: createId(),
    altTitle: "",
    author: "",
    status: "reading",
    rating: 0,
    tags: [],
    currentChapter: 1,
    chapterUpdatedAt: now,
    updatedAt: now, 
    synopsis: "",
    notes: [],
    bookmarks: [],
    sources: [],
    media: [],
    coverUrl: "",
    headerUrl: "",
    createdAt: now,
    lists: [],
    relations: [],
    history: [],
    originCountry: "",
    hidden: false,
    ...partial, 
  };
}

export interface ReadingList {
  stories: any[];
  id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  color?: string;
  visibility: "public" | "private";
  isHidden?: boolean;
  userId: string;
  storyIds: string[];
  count: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// === Helper to convert blob URL to data URL ===
export function blobToDataUrl(blobUrl: string): Promise<string> {
  return fetch(blobUrl)
    .then(r => r.blob())
    .then(blob => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }));
}