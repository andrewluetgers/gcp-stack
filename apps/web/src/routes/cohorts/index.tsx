import { createFileRoute, Link } from "@tanstack/react-router";
import { getCohorts } from "~/lib/server/cohorts";
import { Button } from "@repo/ui";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/cohorts/")({
  loader: () => getCohorts(),
  component: CohortsPage,
});

function CohortsPage() {
  const cohorts = Route.useLoaderData();

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Cohorts</h1>
        <Button asChild>
          <Link to="/cohorts/new">
            <Plus className="mr-2 h-4 w-4" />
            New Cohort
          </Link>
        </Button>
      </div>

      {cohorts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            No cohorts yet. Create your first cohort to get started.
          </p>
          <Button asChild>
            <Link to="/cohorts/new">
              <Plus className="mr-2 h-4 w-4" />
              Create Cohort
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {cohorts.map((cohort) => (
            <Link
              key={cohort.id}
              to="/cohorts/$cohortId"
              params={{ cohortId: cohort.id }}
              className="block p-4 rounded-lg border hover:border-primary transition-colors"
            >
              <h2 className="font-semibold">{cohort.name}</h2>
              {cohort.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {cohort.description}
                </p>
              )}
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span>{cohort.slideCount} slides</span>
                <span>by {cohort.createdBy.name || cohort.createdBy.email}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
