import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

export type RuntimeMode = "connected" | "demo";

export function getRuntimeMode(): RuntimeMode {
  const forced = process.env.TAANA_RUNTIME_MODE?.toLowerCase();
  const hasDbUrl = Boolean(process.env.DATABASE_URL?.trim());

  if (forced === "production") {
    if (!hasDbUrl) {
      throw new Error(
        "TAANA_RUNTIME_MODE is set to 'production' but DATABASE_URL is missing. Refusing to silently fall back to demo mode."
      );
    }
    return "connected";
  }

  if (forced === "demo") {
    return "demo";
  }

  return hasDbUrl ? "connected" : "demo";
}

export function getGeminiMode(): "connected" | "fallback" {
  return Boolean(process.env.GEMINI_API_KEY?.trim()) ? "connected" : "fallback";
}

// Keep a single database instance across Next.js dev HMR reloads
const globalForDb = globalThis as unknown as {
  taanaDb?: ReturnType<typeof drizzlePglite<typeof schema>>;
  taanaPglite?: PGlite;
};

function createDatabase() {
  const mode = getRuntimeMode();
  if (mode === "connected") {
    const sql = neon(process.env.DATABASE_URL!);
    // Both drizzle-orm/neon-http and drizzle-orm/pglite share the exact same
    // PostgreSQL query builder API. Casting keeps unified strict typing.
    return drizzleNeon(sql, { schema }) as unknown as ReturnType<
      typeof drizzlePglite<typeof schema>
    >;
  }

  if (!globalForDb.taanaPglite) {
    const dataDir = path.resolve(
      process.cwd(),
      process.env.TAANA_LOCAL_PG_DIR || ".taana-demo-pg"
    );
    globalForDb.taanaPglite = new PGlite(dataDir);
  }
  return drizzlePglite(globalForDb.taanaPglite, { schema });
}

export function getDb() {
  if (!globalForDb.taanaDb) {
    globalForDb.taanaDb = createDatabase();
  }
  return globalForDb.taanaDb;
}

export function getPgliteClient(): PGlite | null {
  if (getRuntimeMode() !== "demo") return null;
  getDb();
  return globalForDb.taanaPglite ?? null;
}

export const db = getDb();
export * from "./schema";
