"use client"; // runs in the browser

import { useEffect, useState } from "react"; // state and effects
import { getUsers, updateUserRole, removeUser, AppUser, Role } from "@/lib/api/admin"; // removeUser is the NEW function you must add
import { getErrorMessage } from "@/lib/utils"; // turns any error into text
import ConfirmDialog from "@/components/ConfirmDialog"; // the dialog file from before

const ROLES: Role[] = ["customer", "owner", "admin"]; // roles in the dropdown

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]); // list of users
  const [search, setSearch] = useState(""); // search text
  const [loading, setLoading] = useState(true); // true while the list loads
  const [error, setError] = useState(""); // error text for the list

  // Remove flow
  const [removeTarget, setRemoveTarget] = useState<AppUser | null>(null); // user waiting for confirm
  const [removing, setRemoving] = useState(false); // true while the delete request runs

  // Load users from the server
  async function load(q: string) {
    setLoading(true);
    setError("");
    try {
      setUsers(await getUsers(q));
    } catch (e) {
      setError(getErrorMessage(e, "Failed to load users")); // message fixed (it said "update role" before)
    } finally {
      setLoading(false);
    }
  }

  // Search 0.4 seconds after the admin stops typing
  useEffect(() => {
    const timer = setTimeout(() => load(search), 400);
    return () => clearTimeout(timer); // cancel the old timer
  }, [search]);

  // Change the role of one user
  async function changeRole(id: string, role: Role) {
    try {
      await updateUserRole(id, role);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role } : u))); // update the row
    } catch (e) {
      // Example: the server blocks changing your own role
      alert(getErrorMessage(e, "Failed to update role"));
    }
  }

  // Runs after the admin clicks "Confirm Remove" in the dialog
  async function confirmRemove() {
    if (!removeTarget) return; // nothing selected
    setRemoving(true);
    try {
      await removeUser(removeTarget._id); // call DELETE /users/:id
      setUsers((prev) => prev.filter((u) => u._id !== removeTarget._id)); // remove the row
      setRemoveTarget(null); // close the dialog
    } catch (e) {
      setRemoveTarget(null); // close the dialog first
      alert(getErrorMessage(e, "Failed to remove user")); // then show the reason
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">All Users</h1>

      {/* Search box */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email"
        className="mb-6 w-full max-w-sm rounded border px-3 py-2"
      />

      {/* Status messages */}
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && users.length === 0 && <p>No users found.</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-sm text-gray-500">
              <th className="p-2">User</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
              <th className="p-2">Action</th> {/* NEW column */}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b">
                {/* Photo (or first letter) and name */}
                <td className="p-2">
                  <div className="flex items-center gap-3">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-sm text-black">
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <span className="font-medium">{user.name}</span>
                  </div>
                </td>

                <td className="p-2 text-sm">{user.email}</td>

                {/* Role dropdown */}
                <td className="p-2">
                  <select
                    value={user.role}
                    onChange={(e) => changeRole(user._id, e.target.value as Role)}
                    className="rounded border px-2 py-1 capitalize"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Remove button: hidden for admins (server also blocks it) */}
                <td className="p-2">
                  {user.role !== "admin" ? (
                    <button
                      type="button"
                      onClick={() => setRemoveTarget(user)} // only opens the dialog
                      className="rounded bg-red-600 px-3 py-1 text-sm font-medium text-white transition hover:bg-red-700"
                    >
                      Remove
                    </button>
                  ) : (
                    <span className="text-xs text-gray-500">Admin</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirm dialog before removing */}
      <ConfirmDialog
        open={!!removeTarget}
        tone="danger"
        title="Remove User?"
        message={`Are you sure you want to remove ${removeTarget?.name ?? "this user"}? Their data will be deleted and they will be signed out. This cannot be undone.`}
        confirmText="Confirm Remove"
        loading={removing}
        onClose={() => setRemoveTarget(null)}
        onConfirm={confirmRemove}
      />
    </div>
  );
}