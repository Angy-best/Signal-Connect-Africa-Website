import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { verifyAdminCredentials } from "@/lib/submissions.server";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const Route = createFileRoute("/api/admin/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = loginSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json(
              { success: false, error: "Please enter both username and password." },
              { status: 400 },
            );
          }

          const result = verifyAdminCredentials(parsed.data.username, parsed.data.password);
          if (!result.success) {
            return Response.json(
              {
                success: false,
                error: result.error,
                needsConfig: result.needsConfig ?? false,
              },
              { status: result.needsConfig ? 503 : 401 },
            );
          }

          return Response.json({
            success: true,
            token: result.token,
            username: result.username,
          });
        } catch (err) {
          console.error("Admin login error:", err);
          return Response.json(
            { success: false, error: "Authentication service error. Please try again." },
            { status: 500 },
          );
        }
      },
    },
  },
});
