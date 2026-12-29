import { execSync } from "node:child_process";

function run(command) {
  console.log(`[vercel-build] Running: ${command}`);
  execSync(command, { stdio: "inherit" });
}

run("npx prisma generate");

const databaseUrl = process.env.DATABASE_URL || "";
if (databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("prisma+postgres://")) {
  console.log("[vercel-build] PostgreSQL DATABASE_URL detected — syncing schema & seeding initial data...");
  run("npx prisma db push --skip-generate");
  run("npx tsx prisma/seed.ts");
} else {
  console.warn(
    "[vercel-build] PostgreSQL DATABASE_URL is not configured yet. Skipping prisma db push and seed. Connect Prisma Postgres / Neon / Supabase in Vercel Storage and redeploy."
  );
}

run("npx next build");
