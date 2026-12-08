"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  createdAt: string;
};

type Pagination = { page: number; totalPages: number; total: number };

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, totalPages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusChanges, setStatusChanges] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchUsers() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      try {
        // GET /admin/users
        const response = await fetch(`${API_URL}/admin/users?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch users: ${response.status}`);
        if (active) {
          setUsers(result.data);
          setPagination(result.pagination);
        }
      } catch (requestError) {
        console.error("Error fetching admin users:", requestError);
        if (active) {
          setUsers([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load users.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchUsers();
    return () => { active = false; };
  }, [page, search, status]);

  async function updateUserStatus(user: User) {
    const accountStatus = statusChanges[user.id] ?? user.accountStatus;
    setUpdatingId(user.id);
    setActionError(null);
    try {
      // PATCH /admin/users/:userId/status
      const response = await fetch(`${API_URL}/admin/users/${encodeURIComponent(user.id)}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to update account status: ${response.status}`);
      if (status && status !== accountStatus) {
        setUsers((current) => current.filter((item) => item.id !== user.id));
        setPagination((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
      } else {
        setUsers((current) => current.map((item) => item.id === user.id ? { ...item, accountStatus } : item));
      }
      setStatusChanges((current) => ({ ...current, [user.id]: accountStatus }));
    } catch (requestError) {
      console.error("Error updating user status:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not update account status.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">People</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Users</h1>
        <p className="mt-2 text-sm text-slate-500">View customer accounts and access status.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">{loading ? "Loading users..." : `${pagination.total} users`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select aria-label="Filter by account status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option value="">All account statuses</option>{["active", "suspended", "blocked"].map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name or email..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-72" />
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {actionError && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Name", "Email", "Role", "Account status", "Joined", "Actions"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {users.map((user) => <tr key={user.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-800">{user.name}</td><td className="px-5 py-3.5 text-slate-600">{user.email}</td><td className="px-5 py-3.5 text-slate-600">{user.role}</td><td className="px-5 py-3.5 text-slate-600">{user.accountStatus}</td><td className="px-5 py-3.5 text-slate-600">{user.createdAt}</td><td className="px-5 py-3.5"><div className="flex items-center gap-2"><select aria-label={`Account status for ${user.name}`} value={statusChanges[user.id] ?? user.accountStatus} onChange={(event) => setStatusChanges((current) => ({ ...current, [user.id]: event.target.value }))} className="h-9 rounded-lg border border-slate-200 px-2 text-xs">{["active", "suspended", "blocked"].map((item) => <option key={item} value={item}>{item}</option>)}</select><button type="button" disabled={updatingId === user.id || (statusChanges[user.id] ?? user.accountStatus) === user.accountStatus} onClick={() => void updateUserStatus(user)} className="rounded-lg border border-teal-200 px-2 py-1.5 text-xs font-semibold text-teal-800 disabled:opacity-40">{updatingId === user.id ? "Saving..." : "Update"}</button></div></td>
              </tr>)}
              {!loading && users.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">{error ? "Users are unavailable." : "No users found."}</td></tr>}
              {loading && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">Loading users...</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Page {pagination.totalPages ? page : 0} of {pagination.totalPages}</span>
          <div className="flex gap-2"><button type="button" disabled={loading || page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button type="button" disabled={loading || page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div>
        </div>
      </section>
    </div>
  );
}
