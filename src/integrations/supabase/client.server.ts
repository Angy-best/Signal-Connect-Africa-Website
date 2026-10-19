// Server-side Supabase client with optional service role key - bypasses RLS if configured.
// For user-authenticated queries or standard public usage, use the standard Supabase client.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

function createSupabaseAdminClient() {
  const SUPABASE_URL = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"];
  const SUPABASE_SERVICE_ROLE_KEY = process.env["SUPABASE_SERVICE_ROLE_KEY"];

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

let _supabaseAdmin: ReturnType<typeof createSupabaseAdminClient> | undefined;

// Server-side Supabase admin client (null if SUPABASE_SERVICE_ROLE_KEY is not set)
// SECURITY: Only use this for trusted server-side operations, never expose to client code
export const supabaseAdmin = new Proxy({} as ReturnType<typeof createSupabaseAdminClient>, {
  get(_, prop, receiver) {
    if (_supabaseAdmin === undefined) {
      _supabaseAdmin = createSupabaseAdminClient();
    }
    if (!_supabaseAdmin) {
      return undefined;
    }
    return Reflect.get(_supabaseAdmin, prop, receiver);
  },
});
