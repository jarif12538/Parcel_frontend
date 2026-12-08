"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Boxes, CircleAlert, PackageCheck, UsersRound } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type Dashboard = {
  parcels: { total: number; active: number; deliveredToday: number };
  pipeline: Array<{ status: string; count: number }>;
  riders: { available: number; pendingApproval: number };
  complaints: { open: number };
  recentParcels: Array<{
    id: string;
    trackingNumber: string;
    currentStatus: string;
    expectedDeliveryAt: string | null;
    senderName: string;
    pickupCity: string | null;
    recipientCity: string | null;
  }>;
};

const shortcuts = [
  { title: "Manage parcels", description: "Review parcel records and delivery status.", href: "/admin_end/parcels", icon: Boxes },
  { title: "Assignments", description: "View and manage parcel assignments.", href: "/admin_end/assignments", icon: UsersRound },
  { title: "Review complaints", description: "Follow up on customer support requests.", href: "/admin_end/complaints", icon: CircleAlert },
];

export default function AdminOverview() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchDashboard() {
      try {
        // GET /admin/dashboard
        const response = await fetch(`${API_URL}/admin/dashboard`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch dashboard: ${response.status}`);
        if (active) setDashboard(result.data);
      } catch (requestError) {
        console.error("Error fetching admin dashboard:", requestError);
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchDashboard();
    return () => { active = false; };
  }, []);

  const metrics = [
    { label: "Active parcels", value: dashboard?.parcels.active, note: "Across all delivery stages", icon: Boxes, tone: "bg-teal-50 text-teal-700" },
    { label: "Delivered today", value: dashboard?.parcels.deliveredToday, note: `${dashboard?.parcels.total ?? "—"} parcels total`, icon: PackageCheck, tone: "bg-blue-50 text-blue-700" },
    { label: "Riders available", value: dashboard?.riders.available, note: `${dashboard?.riders.pendingApproval ?? "—"} pending approval`, icon: UsersRound, tone: "bg-violet-50 text-violet-700" },
    { label: "Open complaints", value: dashboard?.complaints.open, note: "Awaiting review", icon: CircleAlert, tone: "bg-orange-50 text-orange-700" },
  ];
  const maxPipelineCount = Math.max(1, ...(dashboard?.pipeline.map((stage) => stage.count) ?? [0]));

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Overview</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Good day, Admin</h1>
          <p className="mt-2 text-sm text-slate-500">Here’s what’s happening across your delivery operations.</p>
        </div>
        <p role={error ? "alert" : undefined} className={`w-fit rounded-xl px-3.5 py-2 text-xs font-medium ${error ? "border border-red-200 bg-red-50 text-red-700" : "border border-slate-200 bg-white text-slate-600"}`}>
          {error || (loading ? "Loading dashboard..." : "Live operational data")}
        </p>
      </div>

      <section aria-label="Operational metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return <article key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between"><span className="text-sm font-medium text-slate-500">{metric.label}</span><span className={`grid size-10 place-items-center rounded-xl ${metric.tone}`}><Icon className="size-5" /></span></div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">{metric.value ?? "—"}</p><p className="mt-2 text-xs text-slate-500">{metric.note}</p>
          </article>;
        })}
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Parcel pipeline</h2><p className="mt-1 text-sm text-slate-500">Parcel volume by delivery stage</p>
          <div className="mt-7 space-y-5">
            {dashboard?.pipeline.map((stage) => <div key={stage.status} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-sm">
              <span className="truncate text-slate-600">{stage.status}</span><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-600/70" style={{ width: `${stage.count / maxPipelineCount * 100}%` }} /></div><span className="text-right text-xs text-slate-500">{stage.count}</span>
            </div>)}
            {loading && <p className="text-sm text-slate-500">Loading parcel counts...</p>}
            {!loading && dashboard?.pipeline.length === 0 && <p className="text-sm text-slate-500">No parcel activity yet.</p>}
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Quick access</h2><p className="mt-1 text-sm text-slate-500">Jump to a frequently used section.</p>
          <div className="mt-4 space-y-2">{shortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            return <Link key={shortcut.href} href={shortcut.href} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 no-underline transition hover:border-teal-100 hover:bg-teal-50/50">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><Icon className="size-5" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-800">{shortcut.title}</span><span className="mt-0.5 block text-xs leading-5 text-slate-500">{shortcut.description}</span></span><span aria-hidden="true" className="text-slate-400">→</span>
            </Link>;
          })}</div>
        </section>
      </div>

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6"><div><h2 className="font-semibold text-slate-900">Recent parcels</h2><p className="mt-1 text-sm text-slate-500">Latest parcel activity across the platform.</p></div><Link href="/admin_end/parcels" className="text-sm font-semibold text-teal-700 no-underline hover:text-teal-900">View all parcels →</Link></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr>{["Tracking number", "Sender", "Route", "Status", "Expected delivery"].map((item) => <th key={item} className="px-5 py-3.5">{item}</th>)}</tr></thead>
          <tbody>
            {dashboard?.recentParcels.map((parcel) => <tr key={parcel.id} className="border-t border-slate-100"><td className="px-5 py-3.5 font-medium text-teal-800">{parcel.trackingNumber}</td><td className="px-5 py-3.5 text-slate-700">{parcel.senderName}</td><td className="px-5 py-3.5 text-slate-700">{parcel.pickupCity || "—"} → {parcel.recipientCity || "—"}</td><td className="px-5 py-3.5 text-slate-700">{parcel.currentStatus}</td><td className="px-5 py-3.5 text-slate-700">{parcel.expectedDeliveryAt || "—"}</td></tr>)}
            {loading && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">Loading recent parcels...</td></tr>}
            {!loading && !dashboard?.recentParcels.length && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">{error ? "Recent parcels could not be loaded." : "No recent parcel activity."}</td></tr>}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
