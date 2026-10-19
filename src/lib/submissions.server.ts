import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getServerEnvVar } from "./server-env";

export type ConnectSubmission = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  industry: string;
  country: string;
  phone: string;
  action_type: string;
  details: Record<string, unknown>;
};

export type SuggestionSubmission = {
  id: string;
  created_at: string;
  suggestion: string;
};

export type ContactSubmission = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  message: string;
};

export type AllSubmissions = {
  connect: ConnectSubmission[];
  suggestions: SuggestionSubmission[];
  contact: ContactSubmission[];
};

const DATA_DIR = join(process.cwd(), ".data");
const DATA_FILE = join(DATA_DIR, "submissions.json");

/**
 * Optional local fallback store used during local offline development.
 * Safely guarded with try/catch so on read-only environments like Cloudflare Workers
 * it never throws or blocks execution.
 */
function getLocalDevStore(): AllSubmissions {
  try {
    if (existsSync(DATA_FILE)) {
      const raw = readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw) as AllSubmissions;
      return {
        connect: Array.isArray(parsed.connect) ? parsed.connect : [],
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        contact: Array.isArray(parsed.contact) ? parsed.contact : [],
      };
    }
  } catch {
    // Read-only filesystem or file unavailable
  }
  return { connect: [], suggestions: [], contact: [] };
}

function saveLocalDevStore(data: AllSubmissions) {
  try {
    if (!existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, { recursive: true });
    }
    writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Safe no-op on read-only environments like Cloudflare Workers
  }
}

/**
 * Securely creates a server-side Supabase client using request-time environment variables.
 * Never exposes keys or credentials to the browser.
 */
function getServerSupabaseClient() {
  const url = getServerEnvVar("SUPABASE_URL") || getServerEnvVar("VITE_SUPABASE_URL");
  const key =
    getServerEnvVar("SUPABASE_SERVICE_ROLE_KEY") ||
    getServerEnvVar("SUPABASE_PUBLISHABLE_KEY") ||
    getServerEnvVar("VITE_SUPABASE_PUBLISHABLE_KEY");

  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// ---------------- SUBMISSION HANDLERS ---------------- //

export async function saveConnectSubmission(
  input: Omit<ConnectSubmission, "id" | "created_at">,
): Promise<ConnectSubmission> {
  const submission: ConnectSubmission = {
    id: randomBytes(16).toString("hex"),
    created_at: new Date().toISOString(),
    ...input,
  };

  // Primary durable storage: Supabase
  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("connect_submissions").insert({
        id: submission.id,
        created_at: submission.created_at,
        full_name: submission.full_name,
        email: submission.email,
        industry: submission.industry,
        country: submission.country,
        phone: submission.phone,
        action_type: submission.action_type,
        details: submission.details,
      });
      if (error) {
        console.error("Supabase connect_submissions insert error:", error);
      }
    } catch (err) {
      console.warn("Could not insert connect submission to Supabase:", err);
    }
  } else {
    console.warn("Supabase credentials not found at request time; skipping Supabase insert.");
  }

  // Local development backup (safe no-op in serverless)
  const localStore = getLocalDevStore();
  localStore.connect.unshift(submission);
  saveLocalDevStore(localStore);

  return submission;
}

export async function saveSuggestionSubmission(suggestion: string): Promise<SuggestionSubmission> {
  const record: SuggestionSubmission = {
    id: randomBytes(16).toString("hex"),
    created_at: new Date().toISOString(),
    suggestion: suggestion.trim(),
  };

  // Primary durable storage: Supabase
  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("suggestion_submissions").insert({
        id: record.id,
        created_at: record.created_at,
        suggestion: record.suggestion,
      });
      if (error) {
        console.error("Supabase suggestion_submissions insert error:", error);
      }
    } catch (err) {
      console.warn("Could not insert suggestion submission to Supabase:", err);
    }
  } else {
    console.warn("Supabase credentials not found at request time; skipping Supabase insert.");
  }

  // Local development backup
  const localStore = getLocalDevStore();
  localStore.suggestions.unshift(record);
  saveLocalDevStore(localStore);

  return record;
}

export async function saveContactSubmission(
  input: Omit<ContactSubmission, "id" | "created_at">,
): Promise<ContactSubmission> {
  const record: ContactSubmission = {
    id: randomBytes(16).toString("hex"),
    created_at: new Date().toISOString(),
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
  };

  // Primary durable storage: Supabase
  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("contact_submissions").insert({
        id: record.id,
        created_at: record.created_at,
        name: record.name,
        email: record.email,
        message: record.message,
      });
      if (error) {
        console.error("Supabase contact_submissions insert error:", error);
      }
    } catch (err) {
      console.warn("Could not insert contact submission to Supabase:", err);
    }
  } else {
    console.warn("Supabase credentials not found at request time; skipping Supabase insert.");
  }

  // Local development backup
  const localStore = getLocalDevStore();
  localStore.contact.unshift(record);
  saveLocalDevStore(localStore);

  return record;
}

// ---------------- ADMIN AUTH & FETCHING ---------------- //

function getSessionSecret(): string {
  return (
    getServerEnvVar("ADMIN_SESSION_SECRET") ||
    getServerEnvVar("ADMIN_PASSWORD") ||
    "signal-connect-africa-admin-secret-salt-2026"
  );
}

export function signAdminToken(username: string): string {
  const timestamp = Date.now().toString();
  const nonce = randomBytes(16).toString("hex");
  const payload = `${username}:${timestamp}:${nonce}`;
  const sig = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyAdminToken(token: string): boolean {
  if (!token) return false;
  try {
    const raw = Buffer.from(token, "base64url").toString("utf-8");
    const parts = raw.split(":");
    if (parts.length !== 4) return false;
    const [username, timestampStr, nonce, sig] = parts;
    if (!username || !timestampStr || !nonce || !sig) return false;

    const timestamp = parseInt(timestampStr, 10);
    // Token valid for 12 hours
    if (isNaN(timestamp) || Date.now() - timestamp > 12 * 60 * 60 * 1000) {
      return false;
    }

    const payload = `${username}:${timestampStr}:${nonce}`;
    const expectedSig = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");

    return timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch {
    return false;
  }
}

export type LoginResult =
  | { success: true; token: string; username: string }
  | { success: false; error: string; needsConfig?: boolean };

export function verifyAdminCredentials(user: string, pass: string): LoginResult {
  const expectedUser = getServerEnvVar("ADMIN_USERNAME");
  const expectedPass = getServerEnvVar("ADMIN_PASSWORD");

  if (!expectedUser || !expectedPass) {
    return {
      success: false,
      error:
        "Administrator credentials have not been configured in the environment variables yet. Please set ADMIN_USERNAME and ADMIN_PASSWORD in your private configuration.",
      needsConfig: true,
    };
  }

  const cleanUser = user.trim();
  const userMatch =
    cleanUser.length === expectedUser.length &&
    timingSafeEqual(Buffer.from(cleanUser), Buffer.from(expectedUser));

  const passMatch =
    pass.length === expectedPass.length &&
    timingSafeEqual(Buffer.from(pass), Buffer.from(expectedPass));

  if (userMatch && passMatch) {
    const token = signAdminToken(cleanUser);
    return { success: true, token, username: cleanUser };
  }

  return { success: false, error: "Invalid username or password. Please try again." };
}

/**
 * Loads submissions directly from Supabase as durable storage.
 */
export async function fetchAllSubmissions(token: string): Promise<AllSubmissions | null> {
  if (!verifyAdminToken(token)) {
    return null;
  }

  const result: AllSubmissions = {
    connect: [],
    suggestions: [],
    contact: [],
  };

  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      const [connectRes, suggestRes, contactRes] = await Promise.all([
        supabase.from("connect_submissions").select("*").order("created_at", { ascending: false }),
        supabase
          .from("suggestion_submissions")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("contact_submissions").select("*").order("created_at", { ascending: false }),
      ]);

      if (connectRes.data && connectRes.data.length > 0) {
        result.connect = connectRes.data as ConnectSubmission[];
      }
      if (suggestRes.data && suggestRes.data.length > 0) {
        result.suggestions = suggestRes.data as SuggestionSubmission[];
      }
      if (contactRes.data && contactRes.data.length > 0) {
        result.contact = contactRes.data as ContactSubmission[];
      }
    } catch (err) {
      console.warn("Could not read submissions from Supabase:", err);
    }
  }

  // Merge any local dev records (for offline local development only)
  const localStore = getLocalDevStore();
  const connectIds = new Set(result.connect.map((c) => c.id));
  for (const item of localStore.connect) {
    if (!connectIds.has(item.id)) result.connect.push(item);
  }
  const suggestIds = new Set(result.suggestions.map((s) => s.id));
  for (const item of localStore.suggestions) {
    if (!suggestIds.has(item.id)) result.suggestions.push(item);
  }
  const contactIds = new Set(result.contact.map((c) => c.id));
  for (const item of localStore.contact) {
    if (!contactIds.has(item.id)) result.contact.push(item);
  }

  result.connect.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  result.suggestions.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  result.contact.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  return result;
}
