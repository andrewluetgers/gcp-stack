import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { id: string; title: string; score: number }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Using the TanStack Start API route
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      setResults(data.results);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-12">
      <section className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Search</h1>
        <p className="text-muted-foreground mb-8">
          Search across your data using hybrid search combining full-text and vector similarity.
        </p>

        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your search query..."
              className="flex-1 px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Searching..." : "Search"}
            </button>
          </div>
        </form>

        {results.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Results</h2>
            <div className="space-y-3">
              {results.map((result) => (
                <div
                  key={result.id}
                  className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                      {result.title}
                    </h3>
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

        <div className="mt-12 p-6 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold mb-3">About Hybrid Search</h2>
          <p className="text-muted-foreground leading-relaxed">
            Hybrid search combines traditional full-text search with vector similarity search.
            Full-text search finds exact keyword matches, while vector search understands
            semantic meaning. Together, they provide more relevant results than either
            approach alone.
          </p>
        </div>
      </section>
    </main>
  );
}
