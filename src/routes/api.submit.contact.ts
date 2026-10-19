import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { saveContactSubmission } from "@/lib/submissions.server";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(150),
  email: z.string().trim().email("Valid email is required"),
  message: z.string().trim().min(5, "Message is required").max(3000),
});

export const Route = createFileRoute("/api/submit/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = contactSchema.safeParse(body);
          if (!parsed.success) {
            const firstErr = parsed.error.errors[0]?.message || "Invalid input";
            return Response.json({ success: false, error: firstErr }, { status: 400 });
          }

          const saved = await saveContactSubmission(parsed.data);
          return Response.json({ success: true, id: saved.id });
        } catch (err) {
          console.error("Contact submission error:", err);
          return Response.json(
            { success: false, error: "Failed to send message. Please try again." },
            { status: 500 },
          );
        }
      },
    },
  },
});
