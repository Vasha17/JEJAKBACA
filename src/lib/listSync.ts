import { supabase } from "@/integrations/supabase/client";

export async function syncLists() {
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth.user?.id;
  if (!userId) return;
  const db = supabase as any;
  const { data, error } = await db.from("lists").select("*").eq("user_id", userId);
  if (error) return console.error(error);

  const baseKey = `lists_synced_${userId}`;
  const base = new Set<string>(JSON.parse(localStorage.getItem(baseKey) || "[]"));
  const local = new Map<string, any>(JSON.parse(localStorage.getItem("my_reading_lists") || "[]").map((l: any) => [l.id, l]));
  const cloud = new Map<string, any>(data.map((r: any) => [r.id, {
    id: r.id, name: r.name, description: r.description || "", status: r.status || "Custom",
    color: r.color, isHidden: r.is_hidden, createdAt: r.created_at, updatedAt: r.updated_at, stories: [],
  }]));
  const merged: any[] = [];

  new Set([...local.keys(), ...cloud.keys()]).forEach(id => {
    const a = local.get(id), b = cloud.get(id);
    if (a && b) {
      const newer = Date.parse(b.updatedAt) > Date.parse(a.updatedAt) ? b : a;
      merged.push({ ...newer, isHidden: !!(a.isHidden || b.isHidden) });
    } else if (b || !base.has(id)) merged.push(a || b);
  });

  localStorage.setItem("my_reading_lists", JSON.stringify(merged));
  if (merged.length) {
    const { error: saveError } = await db.from("lists").upsert(merged.map(l => ({
      id: l.id, user_id: userId, name: l.name, description: l.description || "",
      status: l.status || "Custom", color: l.color, is_hidden: !!l.isHidden,
      updated_at: l.updatedAt || new Date().toISOString(),
    })), { onConflict: "id" });
    if (saveError) return console.error(saveError);
  }
  localStorage.setItem(baseKey, JSON.stringify(merged.map(l => l.id)));
}