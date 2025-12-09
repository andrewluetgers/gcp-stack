import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/wsi-data")({
  component: WsiDataPage,
});

function WsiDataPage() {
  return (
    <main className="container mx-auto px-4 py-12">
      <section className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Using WSI Data</h1>
        <p className="text-xl text-muted-foreground mb-12">
          Whole Slide Images (WSI) are high-resolution digital scans of microscope slides
          used in pathology and medical research.
        </p>

        <div className="space-y-12">
          <div>
            <h2 className="text-2xl font-semibold mb-4">What is WSI Data?</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Whole Slide Imaging (WSI) is a technology that captures entire microscope slides
              as high-resolution digital images. These images can be several gigabytes in size
              and contain millions of pixels, enabling detailed analysis at multiple zoom levels.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              WSI data is commonly used in digital pathology for diagnosis, research,
              education, and increasingly for training machine learning models to detect
              patterns and anomalies in tissue samples.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4">Data Structure</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="font-semibold mb-2">Image Tiles</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  WSI images are typically stored as pyramidal tile structures, allowing
                  efficient viewing at different magnification levels without loading
                  the entire image into memory.
                </p>
              </div>
              <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="font-semibold mb-2">Metadata</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Associated metadata includes patient information, scan parameters,
                  annotations, and diagnostic labels that accompany each slide.
                </p>
              </div>
              <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="font-semibold mb-2">Annotations</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Region-of-interest annotations mark specific areas identified by
                  pathologists, including tumor boundaries, cellular features, and
                  diagnostic markers.
                </p>
              </div>
              <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="font-semibold mb-2">Embeddings</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Vector embeddings generated from image patches enable semantic
                  search and similarity matching across large slide collections.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4">Hybrid Search for WSI</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Combining full-text search with vector similarity enables powerful queries across
              WSI collections:
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-muted-foreground">
                  <strong className="text-foreground">Text search</strong> - Find slides by patient ID,
                  diagnosis codes, pathologist notes, or any textual metadata
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-muted-foreground">
                  <strong className="text-foreground">Visual similarity</strong> - Find slides with
                  similar tissue patterns, cellular structures, or morphological features
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-muted-foreground">
                  <strong className="text-foreground">Combined queries</strong> - Search for
                  "adenocarcinoma samples similar to slide X" combining text filters with visual matching
                </span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700">
            <h2 className="text-lg font-semibold mb-3">Try the Search</h2>
            <p className="text-muted-foreground mb-4">
              Explore how hybrid search works with our demo search interface.
            </p>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Go to Search →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
