import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
  integer,
} from "drizzle-orm/pg-core";
import { cohorts } from "./cohorts";
import { users } from "./users";

export type SlideMetadata = {
  dimensions?: { width: number; height: number };
  magnification?: number;
  stain?: string;
  tissue?: string;
  diagnosis?: string;
  [key: string]: unknown;
};

export const cohortSlides = pgTable(
  "cohort_slides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cohortId: uuid("cohort_id")
      .references(() => cohorts.id, { onDelete: "cascade" })
      .notNull(),
    externalSlideId: text("external_slide_id").notNull(),
    addedById: uuid("added_by_id")
      .references(() => users.id)
      .notNull(),
    thumbnailUrl: text("thumbnail_url"),
    metadata: jsonb("metadata").$type<SlideMetadata>().default({}),
    notes: text("notes"),
    position: integer("position").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    cohortIdx: index("cohort_slides_cohort_idx").on(table.cohortId),
    externalIdx: index("cohort_slides_external_idx").on(table.externalSlideId),
    cohortExternalUnique: uniqueIndex("cohort_slides_cohort_external_unique").on(
      table.cohortId,
      table.externalSlideId
    ),
  })
);
