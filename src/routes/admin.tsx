import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import type { AllSubmissions, ConnectSubmission } from "@/lib/submissions.server";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administrator Portal | Signal Connect Africa" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<string>("");

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [needsConfigNotice, setNeedsConfigNotice] = useState<string | null>(null);

  // Dashboard state
  const [submissions, setSubmissions] = useState<AllSubmissions>({
    connect: [],
    suggestions: [],
    contact: [],
  });
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"connect" | "suggestions" | "contact">("connect");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Restore session from sessionStorage on load
  useEffect(() => {
    const savedToken = sessionStorage.getItem("sca_admin_token");
    const savedUser = sessionStorage.getItem("sca_admin_user");
    if (savedToken) {
      setToken(savedToken);
      if (savedUser) setAdminUser(savedUser);
      loadSubmissions(savedToken);
    }
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password || isLoggingIn) return;

    setIsLoggingIn(true);
    setLoginError(null);
    setNeedsConfigNotice(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.needsConfig) {
          setNeedsConfigNotice(json.error);
        } else {
          setLoginError(json.error || "Authentication failed.");
        }
        return;
      }

      setToken(json.token);
      setAdminUser(json.username || username.trim());
      sessionStorage.setItem("sca_admin_token", json.token);
      sessionStorage.setItem("sca_admin_user", json.username || username.trim());
      loadSubmissions(json.token);
    } catch {
      setLoginError("Could not connect to authentication service. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setAdminUser("");
    sessionStorage.removeItem("sca_admin_token");
    sessionStorage.removeItem("sca_admin_user");
    setUsername("");
    setPassword("");
  };

  const loadSubmissions = async (authToken: string) => {
    setIsLoadingData(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/submissions", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        if (res.status === 401) {
          handleLogout();
          throw new Error("Session expired. Please log in again.");
        }
        throw new Error(json.error || "Failed to load submissions.");
      }

      setSubmissions(json.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load data";
      setLoadError(msg);
    } finally {
      setIsLoadingData(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter submissions by search query
  const query = searchQuery.toLowerCase().trim();

  const filteredConnect = submissions.connect.filter((c) => {
    if (!query) return true;
    return (
      c.full_name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.country.toLowerCase().includes(query) ||
      c.industry.toLowerCase().includes(query) ||
      c.action_type.toLowerCase().includes(query) ||
      JSON.stringify(c.details).toLowerCase().includes(query)
    );
  });

  const filteredSuggestions = submissions.suggestions.filter((s) => {
    if (!query) return true;
    return s.suggestion.toLowerCase().includes(query);
  });

  const filteredContact = submissions.contact.filter((m) => {
    if (!query) return true;
    return (
      m.name.toLowerCase().includes(query) ||
      m.email.toLowerCase().includes(query) ||
      m.message.toLowerCase().includes(query)
    );
  });

  // If not authenticated, render Login Screen
  if (!token) {
    return (
      <main className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-md w-full mx-auto my-auto py-12">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-neutral-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Back to Website
          </a>

          <div className="bg-neutral-800/90 border border-neutral-700/60 p-8 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-neutral-700/80">
              <div className="w-10 h-10 bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Lock size={20} />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-normal text-white">Administrator Portal</h1>
                <p className="text-xs text-neutral-400">Signal Connect Africa</p>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed mb-6">
              Please enter your administrator username and password to securely access the
              submissions dashboard.
            </p>

            {loginError && (
              <div className="mb-6 p-3.5 bg-red-950/60 border border-red-700/60 text-red-200 text-xs flex items-start gap-2.5">
                <ShieldAlert size={16} className="shrink-0 mt-0.5 text-red-400" />
                <span>{loginError}</span>
              </div>
            )}

            {needsConfigNotice && (
              <div className="mb-6 p-4 bg-amber-950/60 border border-amber-600/60 text-amber-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <KeyRound size={16} /> Credentials Not Configured
                </div>
                <p className="leading-relaxed">
                  Administrator credentials must be configured in your environment variables:
                </p>
                <code className="block p-2 bg-neutral-900 text-amber-300 font-mono text-[11px] select-all">
                  ADMIN_USERNAME=your_username
                  <br />
                  ADMIN_PASSWORD=your_secure_password
                </code>
                <p className="text-[11px] text-neutral-400">
                  Once set, you will be able to log in with your private credentials.
                </p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-neutral-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                    placeholder="Enter admin username"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-neutral-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-neutral-400 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoggingIn}
                className="w-full mt-4 py-6 rounded-none bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying Credentials...
                  </>
                ) : (
                  "Sign In to Dashboard"
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      {/* Top Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/90 sticky top-0 z-30 px-4 sm:px-8 py-4 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 flex items-center justify-center font-serif text-white font-bold">
            SC
          </div>
          <div>
            <h1 className="font-serif text-lg font-medium text-white leading-tight">
              Signal Connect Africa
            </h1>
            <p className="text-xs text-neutral-400">Administrator Submission Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-400 hidden sm:inline-block">
            Signed in as: <strong className="text-white">{adminUser || "Administrator"}</strong>
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => loadSubmissions(token)}
            disabled={isLoadingData}
            className="rounded-none border-neutral-700 bg-neutral-800 text-neutral-200 hover:text-white hover:bg-neutral-700"
          >
            <RefreshCw size={14} className={`mr-1.5 ${isLoadingData ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleLogout}
            className="rounded-none bg-red-900/40 border border-red-700/60 hover:bg-red-800 text-red-200"
          >
            <LogOut size={14} className="mr-1.5" /> Log Out
          </Button>

          <a
            href="/"
            className="text-xs text-neutral-400 hover:text-white border-l border-neutral-800 pl-3 py-1"
          >
            View Site
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("connect")}
            className={`p-5 text-left border transition-all ${
              activeTab === "connect"
                ? "bg-indigo-950/40 border-indigo-500/80 shadow-md"
                : "bg-neutral-900/60 border-neutral-800 hover:border-neutral-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-2">
                <Users size={14} className="text-indigo-400" /> Connect Form
              </span>
              <span className="text-2xl font-bold font-serif text-white">
                {submissions.connect.length}
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Detailed partnership and community applications
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("suggestions")}
            className={`p-5 text-left border transition-all ${
              activeTab === "suggestions"
                ? "bg-amber-950/40 border-amber-500/80 shadow-md"
                : "bg-neutral-900/60 border-neutral-800 hover:border-neutral-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-2">
                <MessageSquare size={14} className="text-amber-400" /> Suggestion Box
              </span>
              <span className="text-2xl font-bold font-serif text-white">
                {submissions.suggestions.length}
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Visitor opinions, feedback, and community suggestions
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("contact")}
            className={`p-5 text-left border transition-all ${
              activeTab === "contact"
                ? "bg-emerald-950/40 border-emerald-500/80 shadow-md"
                : "bg-neutral-900/60 border-neutral-800 hover:border-neutral-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-2">
                <Mail size={14} className="text-emerald-400" /> Contact Inquiries
              </span>
              <span className="text-2xl font-bold font-serif text-white">
                {submissions.contact.length}
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Direct inquiries submitted from the Contact page
            </p>
          </button>
        </div>

        {/* Search & Navigation Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-neutral-900 border border-neutral-800 p-3">
          <div className="flex border border-neutral-800 bg-neutral-950 overflow-x-auto">
            <button
              onClick={() => setActiveTab("connect")}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                activeTab === "connect"
                  ? "bg-indigo-600 text-white"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              Connect ({filteredConnect.length})
            </button>
            <button
              onClick={() => setActiveTab("suggestions")}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                activeTab === "suggestions"
                  ? "bg-amber-600 text-white"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              Suggestions ({filteredSuggestions.length})
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                activeTab === "contact"
                  ? "bg-emerald-600 text-white"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              Contact Messages ({filteredContact.length})
            </button>
          </div>

          <div className="relative sm:w-72">
            <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search submissions..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-neutral-950 border border-neutral-800 text-white placeholder-neutral-500 focus:border-indigo-500 outline-none"
            />
          </div>
        </div>

        {loadError && (
          <div className="p-4 bg-red-950/60 border border-red-700/60 text-red-200 text-xs">
            {loadError}
          </div>
        )}

        {/* Submissions List Container */}
        <div>
          {/* TAB 1: CONNECT FORM SUBMISSIONS */}
          {activeTab === "connect" && (
            <div className="space-y-4">
              {filteredConnect.length === 0 ? (
                <EmptyState
                  title="No Connect Submissions Found"
                  description={
                    searchQuery
                      ? "No records matched your search query."
                      : "When visitors complete the in-app Connect form, their full responses will appear here."
                  }
                />
              ) : (
                filteredConnect.map((c) => (
                  <ConnectCard
                    key={c.id}
                    submission={c}
                    onCopy={(text) => copyToClipboard(c.id, text)}
                    copied={copiedId === c.id}
                  />
                ))
              )}
            </div>
          )}

          {/* TAB 2: SUGGESTION BOX SUBMISSIONS */}
          {activeTab === "suggestions" && (
            <div className="space-y-4">
              {filteredSuggestions.length === 0 ? (
                <EmptyState
                  title="No Suggestions Found"
                  description={
                    searchQuery
                      ? "No suggestions match your search query."
                      : "Suggestions submitted by visitors on the home page will appear here."
                  }
                />
              ) : (
                filteredSuggestions.map((s) => (
                  <article
                    key={s.id}
                    className="p-6 bg-neutral-900/80 border border-neutral-800 hover:border-neutral-700 transition-colors space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-neutral-400 border-b border-neutral-800 pb-3">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-amber-400" />
                        {formatDate(s.created_at)}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(s.id, s.suggestion)}
                        className="h-7 text-xs text-neutral-400 hover:text-white"
                      >
                        {copiedId === s.id ? (
                          <>
                            <Check size={12} className="mr-1 text-emerald-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={12} className="mr-1" /> Copy Text
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="text-neutral-100 text-sm whitespace-pre-wrap leading-relaxed">
                      {s.suggestion}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {/* TAB 3: CONTACT PAGE SUBMISSIONS */}
          {activeTab === "contact" && (
            <div className="space-y-4">
              {filteredContact.length === 0 ? (
                <EmptyState
                  title="No Contact Inquiries Found"
                  description={
                    searchQuery
                      ? "No contact submissions match your search query."
                      : "Messages sent from the Contact page will be catalogued here."
                  }
                />
              ) : (
                filteredContact.map((m) => (
                  <article
                    key={m.id}
                    className="p-6 bg-neutral-900/80 border border-neutral-800 hover:border-neutral-700 transition-colors space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                      <div>
                        <h3 className="font-semibold text-white text-base">{m.name}</h3>
                        <a
                          href={`mailto:${m.email}`}
                          className="text-xs text-indigo-400 hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Mail size={12} /> {m.email}
                        </a>
                      </div>
                      <span className="text-xs text-neutral-400 flex items-center gap-1">
                        <Calendar size={12} /> {formatDate(m.created_at)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold block mb-1">
                        Message Content:
                      </span>
                      <p className="text-sm text-neutral-200 whitespace-pre-wrap bg-neutral-950 p-4 border border-neutral-800 leading-relaxed">
                        {m.message}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function ConnectCard({
  submission,
  onCopy,
  copied,
}: {
  submission: ConnectSubmission;
  onCopy: (text: string) => void;
  copied: boolean;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <article className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-colors p-6 space-y-4">
      {/* Header Info */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-lg font-serif font-medium text-white">{submission.full_name}</h3>
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">
              {submission.action_type}
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-400 mt-1.5">
            <span className="flex items-center gap-1">
              <Mail size={12} className="text-indigo-400" />
              <a href={`mailto:${submission.email}`} className="hover:text-white hover:underline">
                {submission.email}
              </a>
            </span>
            <span className="flex items-center gap-1">
              <Phone size={12} className="text-neutral-400" />
              {submission.phone}
            </span>
            <span>
              Country: <strong className="text-neutral-300">{submission.country}</strong>
            </span>
            <span>
              Field: <strong className="text-neutral-300">{submission.industry}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <span>{formatDate(submission.created_at)}</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onCopy(JSON.stringify(submission, null, 2))}
            className="h-7 text-xs text-neutral-400 hover:text-white"
          >
            {copied ? (
              <>
                <Check size={12} className="mr-1 text-emerald-400" /> Copied
              </>
            ) : (
              <>
                <Copy size={12} className="mr-1" /> Copy JSON
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Structured Details */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-xs uppercase tracking-wider font-semibold text-neutral-400 hover:text-white flex items-center gap-1"
        >
          {expanded ? "▼ Hide Submission Details" : "► Show Submission Details"}
        </button>

        {expanded && (
          <div className="bg-neutral-950 p-4 border border-neutral-800 text-xs space-y-3">
            {Object.entries(submission.details || {}).map(([key, val]) => (
              <div key={key} className="border-b border-neutral-900 pb-2 last:border-0 last:pb-0">
                <span className="font-semibold text-neutral-400 block mb-0.5">
                  {formatFieldLabel(key)}:
                </span>
                <span className="text-neutral-200">
                  {Array.isArray(val)
                    ? val.join(", ")
                    : typeof val === "boolean"
                      ? val
                        ? "Yes (Confirmed)"
                        : "No"
                      : String(val ?? "None")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="text-center py-16 px-4 bg-neutral-900/40 border border-neutral-800/80">
      <Inbox className="w-12 h-12 mx-auto text-neutral-600 mb-4" />
      <h3 className="font-serif text-lg text-white mb-2">{title}</h3>
      <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">{description}</p>
    </div>
  );
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return format(d, "MMM d, yyyy · h:mm a");
  } catch {
    return dateStr;
  }
}

function formatFieldLabel(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
