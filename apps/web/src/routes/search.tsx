import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@repo/ui";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { id: string; title: string; score: number; metadata?: Record<string, unknown> }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // TODO: Implement actual search API call
      // For now, just simulate a delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      setResults([]);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-12">
      <section className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Search Slides</h1>
        <p className="text-muted-foreground mb-8">
          Search across WSI metadata using hybrid search combining full-text and
          vector similarity.
        </p>

        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by diagnosis, tissue type, stain..."
              className="flex-1 px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button type="submit" disabled={isLoading} size="lg">
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </div>
        </form>

        {results.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Results</h2>
              <Button variant="outline" size="sm">
                Add to Cohort
              </Button>
            </div>
            <div className="space-y-3">
              {results.map((result) => (
                <div
                  key={result.id}
                  className="p-4 rounded-lg border hover:border-primary transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium">{result.title}</h3>
                    <span className="text-sm text-muted-foreground">
                      Score: {(result.score * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {results.length === 0 && query && !isLoading && (
          <p className="text-muted-foreground text-center py-8">
            No results found for "{query}"
          </p>
        )}

        <div className="mt-12 p-6 rounded-lg border bg-muted/50">
          <h2 className="text-lg font-semibold mb-3">About Search</h2>
          <p className="text-muted-foreground leading-relaxed">
            Search uses hybrid retrieval combining keyword matching with semantic
            vector similarity. This helps find relevant slides even when exact
            terminology differs from your query.
          </p>
        </div>
      </section>
    </main>
  );
}
