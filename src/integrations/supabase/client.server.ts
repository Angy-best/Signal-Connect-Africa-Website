// Server-side Supabase client with optional service role key - bypasses RLS if configured.
// For user-authenticated queries or standard public usage, use the standard Supabase client.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { getServerEnvVar } from "@/lib/server-env";

function createSupabaseAdminClient() {
  const SUPABASE_URL = getServerEnvVar("SUPABASE_URL") || getServerEnvVar("VITE_SUPABASE_URL");
  const SUPABASE_SERVICE_ROLE_KEY = getServerEnvVar("SUPABASE_SERVICE_ROLE_KEY");

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  return createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

// Server-side Supabase admin client (null if SUPABASE_SERVICE_ROLE_KEY is not set)
// SECURITY: Only use this for trusted server-side operations, never expose to client code
export const supabaseAdmin = new Proxy({} as ReturnType<typeof createSupabaseAdminClient>, {
  get(_, prop, receiver) {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      return undefined;
    }
    return Reflect.get(admin, prop, receiver);
  },
});
