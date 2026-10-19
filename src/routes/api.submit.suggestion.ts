import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { saveSuggestionSubmission } from "@/lib/submissions.server";

const suggestionSchema = z.object({
  suggestion: z.string().trim().min(5, "Please write at least a few words").max(2000),
});

export const Route = createFileRoute("/api/submit/suggestion")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = suggestionSchema.safeParse(body);
          if (!parsed.success) {
            const firstErr = parsed.error.errors[0]?.message || "Invalid input";
            return Response.json({ success: false, error: firstErr }, { status: 400 });
          }

          const saved = await saveSuggestionSubmission(parsed.data.suggestion);
          return Response.json({ success: true, id: saved.id });
        } catch (err) {
          console.error("Suggestion submission error:", err);
          return Response.json(
            { success: false, error: "Failed to save suggestion. Please try again." },
            { status: 500 },
          );
        }
      },
    },
  },
});
