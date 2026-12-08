"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type Notification = {
  id: string;
  recipientEmail: string;
  eventType: string;
  trackingNumber: string | null;
  status: string;
  retryCount: number;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchNotifications() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      try {
        // GET /admin/notifications
        const response = await fetch(`${API_URL}/admin/notifications?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch notifications: ${response.status}`);
        if (active) {
          setNotifications(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        console.error("Error fetching admin notifications:", requestError);
        if (active) {
          setNotifications([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load notifications.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchNotifications();
    return () => { active = false; };
  }, [page, search, status]);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Support</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Notifications</h1>
        <p className="mt-2 text-sm text-slate-500">Monitor notification delivery records and retries.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{loading ? "Loading notifications..." : `${total} notifications`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-slate-200 px-3 text-sm">
              <option value="">All statuses</option>{["pending", "sent", "failed"].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search email or notification..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-64" />
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Recipient", "Event", "Tracking number", "Delivery status", "Retries"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {notifications.map((notification) => <tr key={notification.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-800">{notification.recipientEmail}</td><td className="px-5 py-3.5 text-slate-600">{notification.eventType}</td><td className="px-5 py-3.5 text-slate-600">{notification.trackingNumber || "—"}</td><td className="px-5 py-3.5 text-slate-600">{notification.status}</td><td className="px-5 py-3.5 text-slate-600">{notification.retryCount}</td>
              </tr>)}
              {!loading && notifications.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">{error ? "Notifications are unavailable." : "No notifications found."}</td></tr>}
              {loading && <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">Loading notifications...</td></tr>}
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
