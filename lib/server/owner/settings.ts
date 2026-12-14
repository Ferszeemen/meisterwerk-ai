import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { EDITABLE_SETTINGS } from "@/lib/demo/owner-config";

export async function saveOwnerSettings(ownerId: string, changes: unknown) {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    return { ok: false as const, reason: "invalid_settings" };
  }
  const patch = changes as Record<string, unknown>;
  for (const [key, value] of Object.entries(patch)) {
    if (key === "enabled") {
      if (typeof value !== "boolean")
        return { ok: false as const, reason: "invalid_settings" };
      continue;
    }
    if (!(key in EDITABLE_SETTINGS))
      return { ok: false as const, reason: "invalid_settings" };
    const [min, max] = EDITABLE_SETTINGS[key as keyof typeof EDITABLE_SETTINGS];
    if (
      typeof value !== "number" ||
      !Number.isInteger(value) ||
      value < min ||
      value > max
    ) {
      return { ok: false as const, reason: "invalid_settings" };
    }
  }
  const admin = createAdminClient();
  const { data: existing, error } = await admin
    .from("demo_settings")
    .select("config")
    .eq("id", true)
    .single();
  if (error || !existing) throw new Error("Settings unavailable");
  const next = { ...existing.config, ...patch };
  const result = await admin
    .from("demo_settings")
    .update({
      config: next,
      updated_by: ownerId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);
  if (result.error) throw new Error("Cannot update demo settings");
  return { ok: true as const };
}
