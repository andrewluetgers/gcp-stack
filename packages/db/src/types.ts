import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { tenants } from "./schema/tenants";
import { users } from "./schema/users";
import { cohorts } from "./schema/cohorts";
import { cohortSlides } from "./schema/slides";
import { auditLogs } from "./schema/audit-logs";

// Tenant types
export type Tenant = InferSelectModel<typeof tenants>;
export type NewTenant = InferInsertModel<typeof tenants>;

// User types
export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

// Cohort types
export type Cohort = InferSelectModel<typeof cohorts>;
export type NewCohort = InferInsertModel<typeof cohorts>;

// Extended types with relations
export type CohortWithCreator = Cohort & {
  createdBy: Pick<User, "id" | "name" | "email" | "image">;
};

export type CohortWithSlides = CohortWithCreator & {
  slides: CohortSlide[];
};

// Slide types
export type CohortSlide = InferSelectModel<typeof cohortSlides>;
export type NewCohortSlide = InferInsertModel<typeof cohortSlides>;

// Audit log types
export type AuditLog = InferSelectModel<typeof auditLogs>;
export type NewAuditLog = InferInsertModel<typeof auditLogs>;
