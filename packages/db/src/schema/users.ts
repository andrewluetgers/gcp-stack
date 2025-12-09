import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenants";

export type UserPreferences = {
  theme?: "light" | "dark" | "system";
  defaultCohortView?: "grid" | "table";
  emailNotifications?: boolean;
};

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .references(() => tenants.id)
      .notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash"), // null for SSO-only users
    name: text("name"),
    image: text("image"),
    role: text("role", { enum: ["admin", "member", "viewer"] })
      .notNull()
      .default("member"),
    preferences: jsonb("preferences").$type<UserPreferences>().default({}),
    lastLoginAt: timestamp("last_login_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index("users_tenant_idx").on(table.tenantId),
    emailTenantIdx: uniqueIndex("users_email_tenant_idx").on(
      table.email,
      table.tenantId
    ),
  })
);
