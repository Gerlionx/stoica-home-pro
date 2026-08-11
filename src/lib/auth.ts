import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { db } from "@/db";
import * as schema from "@/db/schema";

const baseURL = process.env["BETTER_AUTH_URL"] ?? process.env["APP_URL"] ?? "http://192.168.0.3:8095";
const isProd = process.env["NODE_ENV"] === "production";
const authSecret = process.env["BETTER_AUTH_SECRET"];

if (!authSecret) {
  if (isProd) {
    throw new Error("BETTER_AUTH_SECRET must be set in production");
  }
  console.warn("[auth] BETTER_AUTH_SECRET is unset — using a local-dev-only fallback");
}

export const auth = betterAuth({
  baseURL,
  secret: authSecret ?? "stoica-dev-auth-secret-change-before-launch-32c",
  // Secure cookies whenever the public auth URL is HTTPS (live site).
  advanced: {
    useSecureCookies: baseURL.startsWith("https://"),
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    // Public self-signup stays off. Seed may set STOICA_ALLOW_SIGNUP=1 before importing auth.
    disableSignUp: process.env["STOICA_ALLOW_SIGNUP"] !== "1",
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        // New accounts (if signup is ever re-enabled) must not become owners by default.
        defaultValue: "viewer",
        required: false,
        input: false,
      },
    },
  },
  trustedOrigins: [
    baseURL,
    "https://stoicahomeservices.co.uk",
    "https://www.stoicahomeservices.co.uk",
    "http://192.168.0.3:8095",
    "http://100.127.144.93:8095",
    "http://localhost:8095",
    "http://127.0.0.1:8095",
  ],
  plugins: [tanstackStartCookies()],
});

export type Session = typeof auth.$Infer.Session;
