import { z } from "zod";

export const addSlidesToCohortSchema = z.object({
  cohortId: z.string().uuid(),
  slides: z
    .array(
      z.object({
        externalSlideId: z.string().min(1),
        thumbnailUrl: z.string().url().optional(),
        metadata: z.record(z.unknown()).optional(),
        notes: z.string().max(2000).optional(),
      })
    )
    .min(1)
    .max(100),
});

export const updateSlideSchema = z.object({
  id: z.string().uuid(),
  notes: z.string().max(2000).optional().nullable(),
  position: z.number().int().min(0).optional(),
});

export const removeSlideSchema = z.object({
  id: z.string().uuid(),
  cohortId: z.string().uuid(),
});

export type AddSlidesToCohortInput = z.infer<typeof addSlidesToCohortSchema>;
export type UpdateSlideInput = z.infer<typeof updateSlideSchema>;
export type RemoveSlideInput = z.infer<typeof removeSlideSchema>;
