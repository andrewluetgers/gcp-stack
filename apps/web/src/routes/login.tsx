import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@repo/ui";
import { login } from "~/lib/server/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;
      const tenantSlug = formData.get("tenantSlug") as string;

      const result = await login({
        data: { email, password, tenantSlug },
      });

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      // Set the auth cookie
      document.cookie = `auth-token=${result.token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;

      toast.success("Logged in successfully!");
      navigate({ to: "/cohorts" });
    } catch (error) {
      console.error("Login failed:", error);
      toast.error("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground mt-2">
            Sign in to your account to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="tenantSlug" className="text-sm font-medium">
              Organization
            </label>
            <div className="flex items-center gap-2">
              <input
                id="tenantSlug"
                name="tenantSlug"
                type="text"
                required
                placeholder="your-org"
                className="flex-1 px-3 py-2 border rounded-md bg-background"
              />
              <span className="text-muted-foreground">.wsi-cohort.app</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Enter your organization's URL slug
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="w-full px-3 py-2 border rounded-md bg-background"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full px-3 py-2 border rounded-md bg-background"
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">Don't have an account? </span>
          <Link to="/signup" className="text-primary hover:underline">
            Create organization
          </Link>
        </div>

        {process.env.NODE_ENV === "development" && (
          <div className="mt-8 p-4 border rounded-lg bg-muted/50">
            <p className="text-sm font-medium mb-2">Development Mode</p>
            <p className="text-xs text-muted-foreground">
              In dev mode, authentication is bypassed. Use org slug "dev" for
              testing, or create a new organization.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

