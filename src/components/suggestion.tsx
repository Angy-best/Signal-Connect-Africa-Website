import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";

export function SuggestionSection() {
  const [suggestion, setSuggestion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitSuggestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = suggestion.trim();
    if (text.length < 8 || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/submit/suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suggestion: text }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to submit suggestion.");
      }

      setSuccess(true);
      setSuggestion("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="suggestion-section section-pad" aria-labelledby="suggestion-heading">
      <div className="suggestion-layout">
        <div className="suggestion-copy">
          <p className="donate-kicker">Suggestion box</p>
          <h2 id="suggestion-heading">Help us shape what comes next.</h2>
          <p>
            Share your opinions, ideas, or suggestions about Signal Connect Africa. We value every
            thoughtful contribution.
          </p>
        </div>
        <form className="suggestion-form" onSubmit={submitSuggestion}>
          <label htmlFor="visitor-suggestion">Your suggestion</label>

          {success && (
            <div className="mb-4 p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Thank you for sharing your thoughts!</p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Your suggestion has been submitted successfully and delivered to our team.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 text-sm">
              {error}
            </div>
          )}

          <textarea
            id="visitor-suggestion"
            value={suggestion}
            onChange={(event) => {
              setSuggestion(event.target.value);
              if (success) setSuccess(false);
            }}
            minLength={8}
            maxLength={1200}
            required
            rows={5}
            disabled={isSubmitting}
            placeholder="Share an idea, opinion, or suggestion with us…"
          />
          <div className="suggestion-form-footer">
            <span className="text-xs text-muted-foreground">
              {suggestion.trim().length > 0
                ? `${suggestion.trim().length} / 1,200 characters`
                : "Your message goes directly to our leadership team."}
            </span>
            <Button
              type="submit"
              disabled={suggestion.trim().length < 8 || isSubmitting}
              className="min-w-[150px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  Send suggestion <Send aria-hidden="true" className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
