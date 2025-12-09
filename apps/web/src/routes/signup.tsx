import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@repo/ui";
import { createOrganization } from "~/lib/server/onboarding";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [slug, setSlug] = useState("");

  // Generate slug from organization name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 63);
  };

  const handleOrgNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    if (!slug || slug === generateSlug(name.slice(0, -1))) {
      setSlug(generateSlug(name));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const organizationName = formData.get("organizationName") as string;
      const slugValue = formData.get("slug") as string;
      const adminName = formData.get("adminName") as string;
      const adminEmail = formData.get("adminEmail") as string;
      const adminPassword = formData.get("adminPassword") as string;
      const confirmPassword = formData.get("confirmPassword") as string;

      if (adminPassword !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      if (adminPassword.length < 8) {
        toast.error("Password must be at least 8 characters");
        return;
      }

      const result = await createOrganization({
        data: {
          organizationName,
          slug: slugValue,
          adminName,
          adminEmail,
          adminPassword,
        },
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      // Set the auth cookie
      document.cookie = `auth-token=${result.token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;

      toast.success(`Welcome to ${result.tenant.name}!`);
      navigate({ to: "/cohorts" });
    } catch (error) {
      console.error("Signup failed:", error);
      toast.error("Failed to create organization. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Create your organization</h1>
          <p className="text-muted-foreground mt-2">
            Set up your team workspace to start building cohorts
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Organization Details */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Organization</h2>

            <div className="space-y-2">
              <label htmlFor="organizationName" className="text-sm font-medium">
                Organization name
              </label>
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                required
                placeholder="Acme Research Lab"
                className="w-full px-3 py-2 border rounded-md bg-background"
                onChange={handleOrgNameChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="slug" className="text-sm font-medium">
                Organization URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  required
                  placeholder="acme-research"
                  pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase())}
                  className="flex-1 px-3 py-2 border rounded-md bg-background"
                />
                <span className="text-muted-foreground text-sm">.wsi-cohort.app</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Lowercase letters, numbers, and hyphens only
              </p>
            </div>
          </div>

          {/* Admin Account */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Your account</h2>

            <div className="space-y-2">
              <label htmlFor="adminName" className="text-sm font-medium">
                Full name
              </label>
              <input
                id="adminName"
                name="adminName"
                type="text"
                required
                placeholder="Jane Smith"
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="adminEmail" className="text-sm font-medium">
                Email
              </label>
              <input
                id="adminEmail"
                name="adminEmail"
                type="email"
                required
                placeholder="jane@acme.com"
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="adminPassword" className="text-sm font-medium">
                Password
              </label>
              <input
                id="adminPassword"
                name="adminPassword"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
              <p className="text-xs text-muted-foreground">
                At least 8 characters
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Creating organization..." : "Create organization"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">Already have an account? </span>
          <Link to="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

