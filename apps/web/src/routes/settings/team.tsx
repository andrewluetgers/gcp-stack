import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@repo/ui";
import { inviteUser, listOrganizationUsers } from "~/lib/server/onboarding";
import { toast } from "sonner";

export const Route = createFileRoute("/settings/team")({
  loader: () => listOrganizationUsers(),
  component: TeamSettingsPage,
});

function TeamSettingsPage() {
  const users = Route.useLoaderData();
  const [isInviting, setIsInviting] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);

  const handleInvite = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsInviting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get("email") as string;
      const name = formData.get("name") as string;
      const role = formData.get("role") as "admin" | "member" | "viewer";

      const result = await inviteUser({ data: { email, name, role } });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(`Invited ${result.user.email} to the team!`);
      setShowInviteForm(false);
      // Reload to show new user
      window.location.reload();
    } catch (error) {
      console.error("Invite failed:", error);
      toast.error("Failed to invite user. Please try again.");
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Team</h1>
          <p className="text-muted-foreground mt-1">
            Manage your organization's team members
          </p>
        </div>
        <Button onClick={() => setShowInviteForm(!showInviteForm)}>
          {showInviteForm ? "Cancel" : "Invite member"}
        </Button>
      </div>

      {showInviteForm && (
        <div className="mb-8 p-6 border rounded-lg bg-card">
          <h2 className="text-lg font-semibold mb-4">Invite a team member</h2>
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Jane Smith"
                  className="w-full px-3 py-2 border rounded-md bg-background"
                />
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
                  placeholder="jane@example.com"
                  className="w-full px-3 py-2 border rounded-md bg-background"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="role" className="text-sm font-medium">
                Role
              </label>
              <select
                id="role"
                name="role"
                className="w-full px-3 py-2 border rounded-md bg-background"
              >
                <option value="member">Member - Can create and edit cohorts</option>
                <option value="viewer">Viewer - Can only view cohorts</option>
                <option value="admin">Admin - Full access including team management</option>
              </select>
            </div>
            <Button type="submit" disabled={isInviting}>
              {isInviting ? "Sending invite..." : "Send invite"}
            </Button>
          </form>
        </div>
      )}

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Role</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Last login</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 text-sm">{user.name || "—"}</td>
                <td className="px-4 py-3 text-sm">{user.email}</td>
                <td className="px-4 py-3 text-sm">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                      user.role === "admin"
                        ? "bg-primary/10 text-primary"
                        : user.role === "member"
                          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {user.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleDateString()
                    : "Never"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

