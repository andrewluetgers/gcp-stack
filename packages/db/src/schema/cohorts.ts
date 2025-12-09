import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  boolean,
  integer,
  index,
} from "drizzle-orm/pg-core";
import { tenants } from "./tenants";
import { users } from "./users";

export type CohortSearchQuery = {
  query?: string;
  filters?: Record<string, JsonValue>;
  savedAt?: string;
};

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export const cohorts = pgTable(
  "cohorts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .references(() => tenants.id)
      .notNull(),
    createdById: uuid("created_by_id")
      .references(() => users.id)
      .notNull(),
    name: text("name").notNull(),
    description: text("description"),
    searchQuery: jsonb("search_query").$type<CohortSearchQuery>(),
    isPublic: boolean("is_public").default(false),
    isArchived: boolean("is_archived").default(false),
    slideCount: integer("slide_count").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index("cohorts_tenant_idx").on(table.tenantId),
    createdByIdx: index("cohorts_created_by_idx").on(table.createdById),
    tenantPublicIdx: index("cohorts_tenant_public_idx").on(
      table.tenantId,
      table.isPublic
    ),
  })
);
