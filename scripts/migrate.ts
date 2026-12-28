import path from "node:path";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migrateNeon } from "drizzle-orm/neon-http/migrator";
import { db, getRuntimeMode } from "../src/db";

async function runMigrations() {
  const mode = getRuntimeMode();
  const migrationsFolder = path.resolve(process.cwd(), "drizzle");
  console.log(`[TAANA migrate] Running PostgreSQL migrations in ${mode.toUpperCase()} mode...`);

  if (mode === "connected") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await migrateNeon(db as any, { migrationsFolder });
  } else {
    await migratePglite(db, { migrationsFolder });
  }

  console.log("[TAANA migrate] Migrations applied successfully.");
  process.exit(0);
}

runMigrations().catch((err) => {
  console.error("[TAANA migrate] Migration failed:", err);
  process.exit(1);
});
