import { createServerFn } from "@tanstack/react-start";
import { eq, and } from "drizzle-orm";
import { getDb, tenants, users } from "@repo/db";
import { hashPassword, createToken, requireAuth, type Session } from "../auth";
import type { CreateOrganizationInput, InviteUserInput } from "@repo/validators";

// ============================================================================
// Types
// ============================================================================

export type OnboardingResult =
  | {
      success: true;
      tenant: { id: string; name: string; slug: string };
      user: { id: string; email: string; name: string };
      token: string;
    }
  | {
      success: false;
      error: string;
      code: "SLUG_EXISTS" | "EMAIL_EXISTS" | "UNKNOWN";
    };

export type InviteResult =
  | {
      success: true;
      user: { id: string; email: string; name: string; role: string };
    }
  | {
      success: false;
      error: string;
      code: "EMAIL_EXISTS" | "UNAUTHORIZED" | "UNKNOWN";
    };

// ============================================================================
// Create Organization (Signup Flow)
// ============================================================================

/**
 * Creates a new organization with its first admin user.
 * This is the primary entry point for new customer signup.
 */
export const createOrganization = createServerFn({ method: "POST" })
  .inputValidator((d: CreateOrganizationInput) => d)
  .handler(async ({ data }): Promise<OnboardingResult> => {
    const db = await getDb();

    // Check if slug already exists
    const existingTenant = await db.query.tenants.findFirst({
      where: eq(tenants.slug, data.slug),
    });

    if (existingTenant) {
      return {
        success: false,
        error: `Organization "${data.slug}" already exists. Try a different URL.`,
        code: "SLUG_EXISTS",
      };
    }

    // Create the tenant (organization)
    const [tenant] = await db
      .insert(tenants)
      .values({
        name: data.organizationName,
        slug: data.slug,
        settings: {
          features: {
            exports: true,
            collaboration: true,
          },
        },
      })
      .returning();

    if (!tenant) {
      return {
        success: false,
        error: "Failed to create organization",
        code: "UNKNOWN",
      };
    }

    // Create the first admin user
    const passwordHash = await hashPassword(data.adminPassword);

    const [user] = await db
      .insert(users)
      .values({
        tenantId: tenant.id,
        email: data.adminEmail,
        name: data.adminName,
        passwordHash,
        role: "admin",
      })
      .returning();

    if (!user) {
      // Rollback tenant creation
      await db.delete(tenants).where(eq(tenants.id, tenant.id));
      return {
        success: false,
        error: "Failed to create admin user",
        code: "UNKNOWN",
      };
    }

    // Create session token
    const session: Session = {
      user: {
        id: user.id,
        tenantId: tenant.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role as "admin" | "member" | "viewer",
      },
    };

    const token = createToken(session);

    return {
      success: true,
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
      },
      user: {
        id: user.id,
        email: user.email,
        name: user.name || "",
      },
      token,
    };
  });

// ============================================================================
// Invite User to Organization
// ============================================================================

/**
 * Invites a new user to the current organization.
 * Only admins can invite users.
 */
export const inviteUser = createServerFn({ method: "POST" })
  .inputValidator((d: InviteUserInput) => d)
  .handler(async ({ data }): Promise<InviteResult> => {
    const session = await requireAuth();
    const db = await getDb();

    // Only admins can invite users
    if (session.user.role !== "admin") {
      return {
        success: false,
        error: "Only admins can invite users",
        code: "UNAUTHORIZED",
      };
    }

    // Check if user already exists in this tenant
    const existingUser = await db.query.users.findFirst({
      where: and(
        eq(users.email, data.email),
        eq(users.tenantId, session.user.tenantId)
      ),
    });

    if (existingUser) {
      return {
        success: false,
        error: `User with email "${data.email}" already exists in your organization`,
        code: "EMAIL_EXISTS",
      };
    }

    // Create user without password (they'll set it when accepting invite)
    // In a real app, you'd send an email with an invite link
    const [user] = await db
      .insert(users)
      .values({
        tenantId: session.user.tenantId,
        email: data.email,
        name: data.name,
        role: data.role,
        // No passwordHash - user will set password when accepting invite
      })
      .returning();

    if (!user) {
      return {
        success: false,
        error: "Failed to create user",
        code: "UNKNOWN",
      };
    }

    // TODO: In production, send invite email here
    // await sendInviteEmail(user.email, inviteToken);

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name || "",
        role: user.role,
      },
    };
  });

// ============================================================================
// List Organization Users (for admin)
// ============================================================================

export const listOrganizationUsers = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await requireAuth();
    const db = await getDb();

    const orgUsers = await db.query.users.findMany({
      where: eq(users.tenantId, session.user.tenantId),
      columns: {
        id: true,
        email: true,
        name: true,
        role: true,
        lastLoginAt: true,
        createdAt: true,
      },
      orderBy: (users, { asc }) => [asc(users.createdAt)],
    });

    return orgUsers;
  }
);

// ============================================================================
// Seed Development Data
// ============================================================================

/**
 * Seeds development data. Only works in development mode.
 */
export const seedDevelopmentData = createServerFn({ method: "POST" }).handler(
  async (): Promise<OnboardingResult> => {
    if (process.env.NODE_ENV === "production") {
      return {
        success: false,
        error: "Cannot seed in production",
        code: "UNKNOWN",
      };
    }

    const db = await getDb();

    const DEV_TENANT_ID = "00000000-0000-0000-0000-000000000001";
    const DEV_USER_ID = "00000000-0000-0000-0000-000000000002";

    // Check if already seeded
    const existingTenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, DEV_TENANT_ID),
    });

    if (existingTenant) {
      const existingUser = await db.query.users.findFirst({
        where: eq(users.id, DEV_USER_ID),
      });

      return {
        success: true,
        tenant: {
          id: existingTenant.id,
          name: existingTenant.name,
          slug: existingTenant.slug,
        },
        user: existingUser
          ? { id: existingUser.id, email: existingUser.email, name: existingUser.name || "Dev User" }
          : { id: DEV_USER_ID, email: "dev@example.com", name: "Dev User" },
        token: "",
      };
    }

    // Create dev tenant
    await db.insert(tenants).values({
      id: DEV_TENANT_ID,
      name: "Dev Tenant",
      slug: "dev",
      settings: { features: { exports: true, collaboration: true } },
    });

    // Create dev user
    await db.insert(users).values({
      id: DEV_USER_ID,
      tenantId: DEV_TENANT_ID,
      email: "dev@example.com",
      name: "Dev User",
      role: "admin",
    });

    return {
      success: true,
      tenant: { id: DEV_TENANT_ID, name: "Dev Tenant", slug: "dev" },
      user: { id: DEV_USER_ID, email: "dev@example.com", name: "Dev User" },
      token: "",
    };
  }
);
