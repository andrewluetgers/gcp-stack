import { createFileRoute } from "@tanstack/react-router";
import { getCohort } from "~/lib/server/cohorts";

export const Route = createFileRoute("/cohorts/$cohortId")({
  loader: ({ params }) => getCohort({ data: { id: params.cohortId } }),
  component: CohortDetailPage,
});

function CohortDetailPage() {
  const cohort = Route.useLoaderData();

  if (!cohort) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-2xl font-bold">Cohort not found</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-4">{cohort.name}</h1>
      {cohort.description && (
        <p className="text-muted-foreground mb-6">{cohort.description}</p>
      )}
      <div className="text-sm text-muted-foreground">
        <span>{cohort.slideCount} slides</span>
        <span className="mx-2">•</span>
        <span>Created by {cohort.createdBy.name || cohort.createdBy.email}</span>
      </div>
    </div>
  );
}
