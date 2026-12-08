"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type Rider = {
  userId: string;
  name: string;
  email: string;
  riderCode: string;
  approvalStatus: string;
  availability: string;
  serviceAreas: string | string[];
  VEHICLE_TYPE: string;
};

export default function RidersPage() {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [approvalChanges, setApprovalChanges] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchRiders() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      try {
        // GET /admin/riders
        const response = await fetch(`${API_URL}/admin/riders?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch riders: ${response.status}`);
        if (active) {
          setRiders(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        console.error("Error fetching admin riders:", requestError);
        if (active) {
          setRiders([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load riders.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchRiders();
    return () => { active = false; };
  }, [page, search, status]);

  async function updateApproval(rider: Rider) {
    const approvalStatus = approvalChanges[rider.userId] ?? rider.approvalStatus;
    setUpdatingId(rider.userId);
    setActionError(null);
    try {
      // PATCH /admin/riders/:riderId/approval
      const response = await fetch(`${API_URL}/admin/riders/${encodeURIComponent(rider.userId)}/approval`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to update rider approval: ${response.status}`);
      if (status && status !== "available" && status !== "unavailable" && status !== approvalStatus) {
        setRiders((current) => current.filter((item) => item.userId !== rider.userId));
        setTotal((current) => Math.max(0, current - 1));
      } else if (status === "available" && approvalStatus !== "approved") {
        setRiders((current) => current.filter((item) => item.userId !== rider.userId));
        setTotal((current) => Math.max(0, current - 1));
      } else {
        setRiders((current) => current.map((item) => item.userId === rider.userId ? { ...item, approvalStatus } : item));
      }
      setApprovalChanges((current) => ({ ...current, [rider.userId]: approvalStatus }));
    } catch (requestError) {
      console.error("Error updating rider approval:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not update rider approval.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">People</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Riders</h1>
        <p className="mt-2 text-sm text-slate-500">Review rider profiles, approval and availability.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{loading ? "Loading riders..." : `${total} riders`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-slate-200 px-3 text-sm">
              <option value="">All statuses</option>{["approved", "pending", "rejected", "available", "unavailable"].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search rider name or email..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-64" />
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {actionError && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Rider", "Email", "Rider code", "Vehicle", "Service area", "Approval", "Availability", "Actions"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {riders.map((rider) => <tr key={rider.userId} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-800">{rider.name}</td><td className="px-5 py-3.5 text-slate-600">{rider.email}</td><td className="px-5 py-3.5 text-slate-600">{rider.riderCode}</td><td className="px-5 py-3.5 text-slate-600">{rider.VEHICLE_TYPE || "—"}</td><td className="px-5 py-3.5 text-slate-600">{Array.isArray(rider.serviceAreas) ? rider.serviceAreas.join(", ") : rider.serviceAreas || "—"}</td><td className="px-5 py-3.5 text-slate-600">{rider.approvalStatus}</td><td className="px-5 py-3.5 text-slate-600">{rider.availability}</td><td className="px-5 py-3.5"><div className="flex items-center gap-2"><select aria-label={`Approval status for ${rider.name}`} value={approvalChanges[rider.userId] ?? rider.approvalStatus} onChange={(event) => setApprovalChanges((current) => ({ ...current, [rider.userId]: event.target.value }))} className="h-9 rounded-lg border border-slate-200 px-2 text-xs">{["pending", "approved", "rejected"].map((item) => <option key={item} value={item}>{item}</option>)}</select><button type="button" disabled={updatingId === rider.userId || (approvalChanges[rider.userId] ?? rider.approvalStatus) === rider.approvalStatus} onClick={() => void updateApproval(rider)} className="rounded-lg border border-teal-200 px-2 py-1.5 text-xs font-semibold text-teal-800 disabled:opacity-40">{updatingId === rider.userId ? "Saving..." : "Update"}</button></div></td>
              </tr>)}
              {!loading && riders.length === 0 && <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500">{error ? "Riders are unavailable." : "No riders found."}</td></tr>}
              {loading && <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500">Loading riders...</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Page {totalPages ? page : 0} of {totalPages}</span><div className="flex gap-2"><button type="button" disabled={loading || page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button type="button" disabled={loading || page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div>
        </div>
      </section>
    </div>
  );
}
