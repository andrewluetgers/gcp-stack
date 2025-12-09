import { z } from "zod";

export const updateUserPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  defaultCohortView: z.enum(["grid", "table"]).optional(),
  emailNotifications: z.boolean().optional(),
});

export type UpdateUserPreferencesInput = z.infer<
  typeof updateUserPreferencesSchema
>;
