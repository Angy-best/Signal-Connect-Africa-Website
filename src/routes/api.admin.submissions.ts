import { createFileRoute } from "@tanstack/react-router";
import { fetchAllSubmissions } from "@/lib/submissions.server";

export const Route = createFileRoute("/api/admin/submissions")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const authHeader = request.headers.get("authorization") || "";
          const match = /^Bearer\s+(.+)$/i.exec(authHeader);
          const token = match?.[1] || "";

          if (!token) {
            return Response.json(
              { success: false, error: "Unauthorized access: Token required." },
              { status: 401 },
            );
          }

          const submissions = await fetchAllSubmissions(token);
          if (!submissions) {
            return Response.json(
              { success: false, error: "Unauthorized: Invalid or expired session." },
              { status: 401 },
            );
          }

          return Response.json({ success: true, data: submissions });
        } catch (err) {
          console.error("Admin fetch submissions error:", err);
          return Response.json(
            { success: false, error: "Failed to load submissions." },
            { status: 500 },
          );
        }
      },
    },
  },
});
