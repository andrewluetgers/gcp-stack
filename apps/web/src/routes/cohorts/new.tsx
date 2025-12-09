import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@repo/ui";
import { createCohort } from "~/lib/server/cohorts";
import { toast } from "sonner";

export const Route = createFileRoute("/cohorts/new")({
  component: NewCohortPage,
});

function NewCohortPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get("name") as string;
      const description = (formData.get("description") as string) || undefined;
      const isPublic = formData.get("isPublic") === "on";

      await createCohort({
        data: {
          name,
          description,
          isPublic,
        },
      });

      toast.success("Cohort created successfully!");
      navigate({ to: "/cohorts" });
    } catch (error) {
      console.error("Failed to create cohort:", error);
      toast.error("Failed to create cohort. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Create New Cohort</h1>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="w-full px-3 py-2 border rounded-md bg-background"
            placeholder="Enter cohort name"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            className="w-full px-3 py-2 border rounded-md bg-background resize-none"
            placeholder="Optional description"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="isPublic"
            name="isPublic"
            type="checkbox"
            className="rounded"
          />
          <label htmlFor="isPublic" className="text-sm">
            Make this cohort visible to all team members
          </label>
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Cohort"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: "/cohorts" })}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
