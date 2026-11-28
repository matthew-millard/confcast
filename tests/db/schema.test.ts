import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { memberships, organizations, users } from "@db/schema";
import { createTestDb, type TestDb } from "@tests/helpers/testDb";

describe("account schema", () => {
  let db: TestDb;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it("creates a user, organization, and owner membership", async () => {
    const [user] = await db
      .insert(users)
      .values({ email: "owner@example.com", passwordHash: "hash" })
      .returning();
    const [org] = await db.insert(organizations).values({ name: "Example Org" }).returning();
    const [membership] = await db
      .insert(memberships)
      .values({ userId: user.id, organizationId: org.id, role: "owner" })
      .returning();

    expect(user.emailVerifiedAt).toBeNull();
    expect(membership.role).toBe("owner");

    const rows = await db.select().from(memberships).where(eq(memberships.userId, user.id));
    expect(rows).toHaveLength(1);
  });

  it("enforces unique email on users", async () => {
    await db.insert(users).values({ email: "owner@example.com", passwordHash: "h" });
    await expect(
      db.insert(users).values({ email: "owner@example.com", passwordHash: "h" }),
    ).rejects.toThrow();
  });

  it("enforces the memberships (user_id, organization_id) unique constraint", async () => {
    const [user] = await db
      .insert(users)
      .values({ email: "owner@example.com", passwordHash: "h" })
      .returning();
    const [org] = await db.insert(organizations).values({ name: "Example Org" }).returning();

    await db.insert(memberships).values({ userId: user.id, organizationId: org.id, role: "owner" });
    await expect(
      db.insert(memberships).values({ userId: user.id, organizationId: org.id, role: "owner" }),
    ).rejects.toThrow();
  });

  it("rejects a membership role outside the enum", async () => {
    const [user] = await db
      .insert(users)
      .values({ email: "owner@example.com", passwordHash: "h" })
      .returning();
    const [org] = await db.insert(organizations).values({ name: "Example Org" }).returning();

    await expect(
      db
        .insert(memberships)
        .values({ userId: user.id, organizationId: org.id, role: "manager" as never }),
    ).rejects.toThrow();
  });

  it("deletes a user's memberships when the user is deleted", async () => {
    const [user] = await db
      .insert(users)
      .values({ email: "owner@example.com", passwordHash: "h" })
      .returning();
    const [org] = await db.insert(organizations).values({ name: "Example Org" }).returning();
    await db.insert(memberships).values({ userId: user.id, organizationId: org.id, role: "owner" });

    await db.delete(users).where(eq(users.id, user.id));

    const rows = await db.select().from(memberships).where(eq(memberships.userId, user.id));
    expect(rows).toHaveLength(0);
  });
});
