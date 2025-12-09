import { relations } from "drizzle-orm";
import { tenants } from "./schema/tenants";
import { users } from "./schema/users";
import { cohorts } from "./schema/cohorts";
import { cohortSlides } from "./schema/slides";
import { auditLogs } from "./schema/audit-logs";

export const tenantsRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  cohorts: many(cohorts),
  auditLogs: many(auditLogs),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  createdCohorts: many(cohorts),
  addedSlides: many(cohortSlides),
  auditLogs: many(auditLogs),
}));

export const cohortsRelations = relations(cohorts, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [cohorts.tenantId],
    references: [tenants.id],
  }),
  createdBy: one(users, {
    fields: [cohorts.createdById],
    references: [users.id],
  }),
  slides: many(cohortSlides),
}));

export const cohortSlidesRelations = relations(cohortSlides, ({ one }) => ({
  cohort: one(cohorts, {
    fields: [cohortSlides.cohortId],
    references: [cohorts.id],
  }),
  addedBy: one(users, {
    fields: [cohortSlides.addedById],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  tenant: one(tenants, {
    fields: [auditLogs.tenantId],
    references: [tenants.id],
  }),
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));
