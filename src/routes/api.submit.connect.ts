import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { saveConnectSubmission } from "@/lib/submissions.server";

const connectSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(150),
  email: z.string().trim().email("Valid email is required"),
  industry: z.string().trim().min(1, "Industry or field is required"),
  country: z.string().trim().min(1, "Country is required"),
  phone: z.string().trim().min(3, "Phone number is required"),
  action_type: z.string().trim().min(1, "Please choose an action"),
  details: z.record(z.unknown()).default({}),
});

export const Route = createFileRoute("/api/submit/connect")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = connectSchema.safeParse(body);
          if (!parsed.success) {
            const firstErr = parsed.error.errors[0]?.message || "Invalid input";
            return Response.json({ success: false, error: firstErr }, { status: 400 });
          }

          const saved = await saveConnectSubmission(parsed.data);
          return Response.json({ success: true, id: saved.id });
        } catch (err) {
          console.error("Connect form submission error:", err);
          return Response.json(
            { success: false, error: "Failed to process submission. Please try again." },
            { status: 500 },
          );
        }
      },
    },
  },
});
