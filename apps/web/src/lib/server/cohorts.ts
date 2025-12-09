import { createServerFn } from "@tanstack/react-start";
import { eq, desc, and } from "drizzle-orm";
import { getDb, cohorts } from "@repo/db";
import { requireAuth } from "../auth";
import type {
  CreateCohortInput,
  UpdateCohortInput,
} from "@repo/validators";
import type { Cohort, CohortWithCreator } from "@repo/db";

type GetCohortInput = { id: string };
type DeleteCohortInput = { id: string };

// GET /api/cohorts - List cohorts for current tenant
export const getCohorts = createServerFn({ method: "GET" }).handler(
  async (): Promise<CohortWithCreator[]> => {
    const session = await requireAuth();
    const db = await getDb();

    const results = await db.query.cohorts.findMany({
      where: eq(cohorts.tenantId, session.user.tenantId),
      orderBy: desc(cohorts.updatedAt),
      with: {
        createdBy: {
          columns: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return results;
  }
);

// GET /api/cohorts/:id - Get single cohort
export const getCohort = createServerFn({ method: "GET" })
  .inputValidator((d: GetCohortInput) => d)
  .handler(async ({ data }): Promise<CohortWithCreator | null> => {
    const session = await requireAuth();
    const db = await getDb();

    const result = await db.query.cohorts.findFirst({
      where: and(
        eq(cohorts.id, data.id),
        eq(cohorts.tenantId, session.user.tenantId)
      ),
      with: {
        createdBy: {
          columns: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return result ?? null;
  });

// POST /api/cohorts - Create cohort
export const createCohort = createServerFn({ method: "POST" })
  .inputValidator((d: CreateCohortInput) => d)
  .handler(async ({ data }): Promise<Cohort> => {
    const session = await requireAuth();
    const db = await getDb();

    const [result] = await db
      .insert(cohorts)
      .values({
        name: data.name,
        description: data.description,
        isPublic: data.isPublic,
        tenantId: session.user.tenantId,
        createdById: session.user.id,
      })
      .returning();

    return result!;
  });

// PATCH /api/cohorts/:id - Update cohort
export const updateCohort = createServerFn({ method: "POST" })
  .inputValidator((d: UpdateCohortInput) => d)
  .handler(async ({ data }): Promise<Cohort> => {
    const session = await requireAuth();
    const db = await getDb();

    const { id, searchQuery, ...updates } = data;

    const [result] = await db
      .update(cohorts)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(cohorts.id, id),
          eq(cohorts.tenantId, session.user.tenantId)
        )
      )
      .returning();

    if (!result) {
      throw new Error("Cohort not found");
    }

    return result;
  });

// DELETE /api/cohorts/:id
export const deleteCohort = createServerFn({ method: "POST" })
  .inputValidator((d: DeleteCohortInput) => d)
  .handler(async ({ data }): Promise<void> => {
    const session = await requireAuth();
    const db = await getDb();

    await db
      .delete(cohorts)
      .where(
        and(
          eq(cohorts.id, data.id),
          eq(cohorts.tenantId, session.user.tenantId)
        )
      );
  });
