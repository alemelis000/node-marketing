import { createClient } from "@supabase/supabase-js";

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (key.startsWith("sb_publishable_")) {
    console.error(
      "[supabase] SUPABASE_SERVICE_ROLE_KEY looks like a publishable key — use the service_role secret from Supabase Dashboard → API"
    );
    return null;
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
