import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { Trash2, Search, Loader, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const Route = createFileRoute("/dev")({
  head: () => ({ meta: [{ title: "Dev Tools — Passport" }] }),
  component: DevTools,
});

interface User {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

function DevTools() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);

  // Fetch users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/dev/users`);
      const data = await res.json();

      if (data.success) {
        setUsers(data.data || []);
      } else {
        setMessage({ type: "error", text: data.message || "Failed to load users" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to load users" });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchText) return users;
    const q = searchText.toLowerCase();
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q)
    );
  }, [users, searchText]);

  const handleDelete = async (userId: string, email: string) => {
    setDeleting(userId);
    try {
      const res = await fetch(`${API_BASE_URL}/dev/users/${userId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setMessage({ type: "success", text: `Deleted ${email}` });
      } else {
        setMessage({ type: "error", text: data.message || "Failed to delete user" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to delete user" });
    } finally {
      setDeleting(null);
      setShowConfirm(null);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-block px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-xs font-medium text-red-600 mb-3">
            ⚠️ DEVELOPMENT ONLY
          </div>
          <h1 className="text-3xl font-bold mb-2">Dev Tools</h1>
          <p className="text-muted-foreground">Manage test users for development</p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={cn(
              "mb-4 rounded-lg border px-4 py-3 flex items-start gap-3",
              message.type === "success"
                ? "bg-green-500/10 border-green-500/30 text-green-700"
                : "bg-red-500/10 border-red-500/30 text-red-700"
            )}
          >
            {message.type === "success" ? (
              <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            )}
            <div>{message.text}</div>
            <button
              onClick={() => setMessage(null)}
              className="ml-auto text-sm underline opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by email or name..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border outline-none focus:border-primary/60 transition text-sm"
            />
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {searchText ? "No users found" : "No users yet"}
          </div>
        ) : (
          <div className="border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Email</th>
                  <th className="px-4 py-3 text-left font-medium">Name</th>
                  <th className="px-4 py-3 text-left font-medium">Verified</th>
                  <th className="px-4 py-3 text-left font-medium">Onboarded</th>
                  <th className="px-4 py-3 text-left font-medium">Created</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-border hover:bg-secondary/50 transition">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">{user.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-block px-2 py-1 rounded text-xs font-medium",
                          user.emailVerified
                            ? "bg-green-500/10 text-green-700"
                            : "bg-yellow-500/10 text-yellow-700"
                        )}
                      >
                        {user.emailVerified ? "✓ Yes" : "✗ No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-block px-2 py-1 rounded text-xs font-medium",
                          user.onboardingCompleted
                            ? "bg-green-500/10 text-green-700"
                            : "bg-gray-500/10 text-gray-700"
                        )}
                      >
                        {user.onboardingCompleted ? "✓ Yes" : "✗ No"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {showConfirm === user.id ? (
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            onClick={() => handleDelete(user.id, user.email)}
                            disabled={deleting === user.id}
                            className="px-2 py-1 rounded text-xs font-medium bg-red-500/20 text-red-600 hover:bg-red-500/30 transition disabled:opacity-50"
                          >
                            {deleting === user.id ? "Deleting..." : "Confirm"}
                          </button>
                          <button
                            onClick={() => setShowConfirm(null)}
                            disabled={deleting === user.id}
                            className="px-2 py-1 rounded text-xs font-medium bg-secondary text-muted-foreground hover:bg-secondary/80 transition disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowConfirm(user.id)}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-red-600 hover:bg-red-500/10 transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Stats */}
        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Total users: <span className="font-medium">{users.length}</span> |
            Showing: <span className="font-medium">{filteredUsers.length}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
