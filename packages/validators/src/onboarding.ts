import { z } from "zod";

/**
 * Schema for creating a new organization with its first admin user.
 * Used during customer onboarding / signup.
 */
export const createOrganizationSchema = z.object({
  organizationName: z.string().min(1, "Organization name is required").max(255),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .max(63, "Slug must be at most 63 characters")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Slug must be lowercase alphanumeric with hyphens (e.g., my-org)"
    ),
  adminEmail: z.string().email("Invalid email address"),
  adminName: z.string().min(1, "Name is required").max(255),
  adminPassword: z.string().min(8, "Password must be at least 8 characters"),
});

/**
 * Schema for logging in to an existing organization.
 */
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  tenantSlug: z.string().min(1, "Organization is required"),
});

/**
 * Schema for inviting a user to an organization.
 */
export const inviteUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required").max(255),
  role: z.enum(["admin", "member", "viewer"]).default("member"),
});

/**
 * Schema for accepting an invite and setting password.
 */
export const acceptInviteSchema = z.object({
  inviteToken: z.string().min(1, "Invite token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// Type exports
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;
