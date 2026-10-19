import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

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

function ensureStorage(): AllSubmissions {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(DATA_FILE)) {
    const initial: AllSubmissions = { connect: [], suggestions: [], contact: [] };
    writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const raw = readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AllSubmissions;
    return {
      connect: Array.isArray(parsed.connect) ? parsed.connect : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      contact: Array.isArray(parsed.contact) ? parsed.contact : [],
    };
  } catch {
    const initial: AllSubmissions = { connect: [], suggestions: [], contact: [] };
    writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

function persistStorage(data: AllSubmissions) {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function getServerSupabaseClient() {
  const url = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_SERVICE_ROLE_KEY"] ||
    process.env["SUPABASE_PUBLISHABLE_KEY"] ||
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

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

  // Local persistent save
  const store = ensureStorage();
  store.connect.unshift(submission);
  persistStorage(store);

  // Supabase save (if configured)
  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("connect_submissions").insert({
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
    } catch (err) {
      console.warn("Could not sync connect submission to Supabase:", err);
    }
  }

  return submission;
}

export async function saveSuggestionSubmission(suggestion: string): Promise<SuggestionSubmission> {
  const record: SuggestionSubmission = {
    id: randomBytes(16).toString("hex"),
    created_at: new Date().toISOString(),
    suggestion: suggestion.trim(),
  };

  const store = ensureStorage();
  store.suggestions.unshift(record);
  persistStorage(store);

  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("suggestion_submissions").insert({
        id: record.id,
        created_at: record.created_at,
        suggestion: record.suggestion,
      });
    } catch (err) {
      console.warn("Could not sync suggestion submission to Supabase:", err);
    }
  }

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

  const store = ensureStorage();
  store.contact.unshift(record);
  persistStorage(store);

  const supabase = getServerSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("contact_submissions").insert({
        id: record.id,
        created_at: record.created_at,
        name: record.name,
        email: record.email,
        message: record.message,
      });
    } catch (err) {
      console.warn("Could not sync contact submission to Supabase:", err);
    }
  }

  return record;
}

// ---------------- ADMIN AUTH & FETCHING ---------------- //

const SESSION_SECRET =
  process.env["ADMIN_SESSION_SECRET"] ||
  process.env["LOVABLE_CRON_SECRET"] ||
  "signal-connect-africa-admin-secret-salt-2026";

export function signAdminToken(username: string): string {
  const timestamp = Date.now().toString();
  const nonce = randomBytes(16).toString("hex");
  const payload = `${username}:${timestamp}:${nonce}`;
  const sig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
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
    const expectedSig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");

    return timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch {
    return false;
  }
}

export type LoginResult =
  | { success: true; token: string; username: string }
  | { success: false; error: string; needsConfig?: boolean };

export function verifyAdminCredentials(user: string, pass: string): LoginResult {
  const expectedUser = process.env["ADMIN_USERNAME"];
  const expectedPass = process.env["ADMIN_PASSWORD"];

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

export async function fetchAllSubmissions(token: string): Promise<AllSubmissions | null> {
  if (!verifyAdminToken(token)) {
    return null;
  }

  const store = ensureStorage();

  // Also query Supabase if available and merge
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
        const ids = new Set(store.connect.map((c) => c.id));
        for (const item of connectRes.data) {
          if (!ids.has(item.id)) store.connect.push(item as ConnectSubmission);
        }
      }

      if (suggestRes.data && suggestRes.data.length > 0) {
        const ids = new Set(store.suggestions.map((s) => s.id));
        for (const item of suggestRes.data) {
          if (!ids.has(item.id)) store.suggestions.push(item as SuggestionSubmission);
        }
      }

      if (contactRes.data && contactRes.data.length > 0) {
        const ids = new Set(store.contact.map((c) => c.id));
        for (const item of contactRes.data) {
          if (!ids.has(item.id)) store.contact.push(item as ContactSubmission);
        }
      }
    } catch (err) {
      console.warn("Could not read submissions from Supabase, serving local store:", err);
    }
  }

  store.connect.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  store.suggestions.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  store.contact.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return store;
}
