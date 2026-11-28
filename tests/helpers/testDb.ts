import { PGlite } from "@electric-sql/pglite";
import { pushSchema } from "drizzle-kit/api";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "@db/schema";

export type TestDb = ReturnType<typeof drizzle<typeof schema>>;

// Builds the test database straight from schema.ts, so tests don't depend on migrations.
export async function createTestDb(): Promise<TestDb> {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  const { apply } = await pushSchema(schema, db as never);
  await apply();
  return db;
}
