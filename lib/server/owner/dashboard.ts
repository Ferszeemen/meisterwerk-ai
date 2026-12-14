import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type OwnerSession = {
  id: string;
  verified_email: string;
  status: "active" | "ended" | "expired";
  created_at: string;
  expires_at: string;
  ended_at: string | null;
  cleaned_at: string | null;
  orders: number;
  ai_runs: number;
  cleanup_status: string | null;
};

export type OwnerDashboard = {
  sessions_active: number;
  orders_active: number;
  ai_runs_24h: number;
  cleanup_pending: number;
  settings: Record<string, number | boolean>;
  sessions: OwnerSession[];
};

export async function loadOwnerDashboard(): Promise<OwnerDashboard> {
  const { data, error } = await createAdminClient().rpc("demo_owner_dashboard");
  if (error || !data || !Array.isArray(data.sessions)) {
    console.error("Owner dashboard unavailable:", error?.code);
    throw new Error("Owner dashboard unavailable");
  }
  return data as OwnerDashboard;
}
