import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export type TenantSettings = {
  allowedDomains?: string[];
  features?: {
    exports?: boolean;
    collaboration?: boolean;
  };
};

export const tenants = pgTable(
  "tenants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(), // URL-safe identifier
    domain: text("domain"),
    settings: jsonb("settings").$type<TenantSettings>().default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("tenants_slug_idx").on(table.slug),
    domainIdx: uniqueIndex("tenants_domain_idx").on(table.domain),
  })
);
