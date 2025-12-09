import { createAPIFileRoute } from "@tanstack/react-start/api";

// Example API route for TanStack Start
// This demonstrates how to create server-side API endpoints

export const APIRoute = createAPIFileRoute("/api/search")({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const query = url.searchParams.get("q") || "";

    // Simulated search results - in production this would query Convex
    const mockResults = [
      { id: "1", title: "Introduction to Vector Search", score: 0.95 },
      { id: "2", title: "Hybrid Search Techniques", score: 0.87 },
      { id: "3", title: "Full-Text Search with Convex", score: 0.82 },
    ].filter(r =>
      query === "" || r.title.toLowerCase().includes(query.toLowerCase())
    );

    return Response.json({
      query,
      results: mockResults,
      count: mockResults.length,
    });
  },

  POST: async ({ request }) => {
    const body = await request.json();
    const { query, filters } = body;

    // Example POST handler for more complex search requests
    return Response.json({
      query,
      filters,
      results: [],
      message: "POST search endpoint - implement with Convex",
    });
  },
});
