import { z } from "zod";

export const createCohortSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  description: z.string().max(2000).optional(),
  isPublic: z.boolean().default(false),
  searchQuery: z
    .object({
      query: z.string().optional(),
      filters: z.record(z.unknown()).optional(),
      savedAt: z.string().optional(),
    })
    .optional(),
});

export const updateCohortSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).optional().nullable(),
  isPublic: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  searchQuery: z
    .object({
      query: z.string().optional(),
      filters: z.record(z.unknown()).optional(),
      savedAt: z.string().optional(),
    })
    .optional()
    .nullable(),
});

export const cohortListParamsSchema = z.object({
  search: z.string().optional(),
  isArchived: z.boolean().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});

export type CreateCohortInput = z.infer<typeof createCohortSchema>;
export type UpdateCohortInput = z.infer<typeof updateCohortSchema>;
export type CohortListParams = z.infer<typeof cohortListParamsSchema>;
