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

type TaanaDb = ReturnType<typeof drizzlePglite<typeof schema>>;

const globalForDb = globalThis as unknown as {
  taanaDb?: TaanaDb;
  taanaPglite?: PGlite;
};

function createDatabase(): TaanaDb {
  const mode = getRuntimeMode();
  if (mode === "connected") {
    const sql = neon(process.env.DATABASE_URL!);
    return drizzleNeon(sql, { schema }) as unknown as TaanaDb;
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

export function getDb(): TaanaDb {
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

// Lazy proxy prevents PGlite from opening file locks during Next.js build-time route collection.
export const db: TaanaDb = new Proxy({} as TaanaDb, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export * from "./schema";
