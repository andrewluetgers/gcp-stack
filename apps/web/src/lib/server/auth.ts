import { createServerFn } from "@tanstack/react-start";
import { getDb, users, tenants } from "@repo/db";
import { eq, and } from "drizzle-orm";
import {
  hashPassword,
  authenticateUser,
  getSession,
  type Session,
} from "../auth";

type LoginInput = {
  email: string;
  password: string;
  tenantSlug: string;
};

type RegisterInput = {
  email: string;
  password: string;
  name: string;
  tenantSlug: string;
};

export const login = createServerFn({ method: "POST" })
  .inputValidator((d: LoginInput) => d)
  .handler(async ({ data }): Promise<{ token: string } | { error: string }> => {
    const db = await getDb();

    // Find tenant by slug
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.slug, data.tenantSlug),
    });

    if (!tenant) {
      return { error: "Invalid tenant" };
    }

    const result = await authenticateUser(data.email, data.password, tenant.id);

    if (!result) {
      return { error: "Invalid email or password" };
    }

    return { token: result.token };
  });

export const register = createServerFn({ method: "POST" })
  .inputValidator((d: RegisterInput) => d)
  .handler(async ({ data }): Promise<{ token: string } | { error: string }> => {
    const db = await getDb();

    // Find tenant by slug
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.slug, data.tenantSlug),
    });

    if (!tenant) {
      return { error: "Invalid tenant" };
    }

    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: and(eq(users.email, data.email), eq(users.tenantId, tenant.id)),
    });

    if (existingUser) {
      return { error: "User already exists" };
    }

    // Create user
    const passwordHash = await hashPassword(data.password);
    await db.insert(users).values({
      email: data.email,
      name: data.name,
      passwordHash,
      tenantId: tenant.id,
      role: "member",
    });

    // Authenticate to get token
    const result = await authenticateUser(data.email, data.password, tenant.id);

    if (!result) {
      return { error: "Failed to authenticate after registration" };
    }

    return { token: result.token };
  });

export const getMe = createServerFn({ method: "GET" }).handler(
  async (): Promise<Session | null> => {
    return getSession();
  }
);
