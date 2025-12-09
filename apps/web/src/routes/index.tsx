import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@repo/ui";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main className="container mx-auto px-4 py-12">
      <section className="text-center mb-16">
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl mb-4">
          WSI Cohort Builder
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Build, manage, and collaborate on whole slide image cohorts. Search
          WSI metadata, save results as cohorts, and work together with your
          team.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link to="/cohorts">View Cohorts</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/search">Search Slides</Link>
          </Button>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        <div className="text-center p-6">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <h3 className="font-semibold mb-2">Vector Search</h3>
          <p className="text-sm text-muted-foreground">
            Search WSI metadata using semantic vector search to find relevant
            slides quickly.
          </p>
        </div>

        <div className="text-center p-6">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
          <h3 className="font-semibold mb-2">Cohort Management</h3>
          <p className="text-sm text-muted-foreground">
            Organize slides into cohorts, add notes, and track your research
            collections.
          </p>
        </div>

        <div className="text-center p-6">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
              />
            </svg>
          </div>
          <h3 className="font-semibold mb-2">Team Collaboration</h3>
          <p className="text-sm text-muted-foreground">
            Share cohorts with team members and collaborate on slide
            collections.
          </p>
        </div>
      </section>
    </main>
  );
}
