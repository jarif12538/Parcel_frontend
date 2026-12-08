"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type Parcel = {
  id: string;
  trackingNumber: string;
  senderName: string;
  recipientName: string | null;
  destinationCity: string | null;
  currentStatus: string;
  expectedDeliveryAt: string | null;
  hasActiveAssignment: boolean | number;
};

type Rider = { userId: string; name: string; riderCode: string };
type DetailRow = Record<string, unknown>;
type ParcelDetails = {
  parcel: DetailRow;
  assignments: DetailRow[];
  events: DetailRow[];
  deliveryOtps: DetailRow[];
  locations: DetailRow[];
  complaints: DetailRow[];
  auditLogs: DetailRow[];
};

function display(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ParcelsPage() {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [ridersLoading, setRidersLoading] = useState(false);
  const [selectedRiderId, setSelectedRiderId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [details, setDetails] = useState<ParcelDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [trackingLookup, setTrackingLookup] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchParcels() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      try {
        // GET /admin/parcels
        const response = await fetch(`${API_URL}/admin/parcels?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch parcels: ${response.status}`);
        if (active) {
          setParcels(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        console.error("Error fetching admin parcels:", requestError);
        if (active) {
          setParcels([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load parcels.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchParcels();
    return () => { active = false; };
  }, [page, search, status, refreshKey]);

  useEffect(() => {
    if (!selectedParcel) return;
    const parcelId = selectedParcel.id;
    let active = true;
    async function fetchAvailableRiders() {
      setRidersLoading(true);
      setActionError(null);
      const query = new URLSearchParams({ limit: "100" });
      try {
        // GET /admin/parcels/:parcelId/available-riders
        const response = await fetch(`${API_URL}/admin/parcels/${encodeURIComponent(parcelId)}/available-riders?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch available riders: ${response.status}`);
        if (active) setRiders(result.data);
      } catch (requestError) {
        console.error("Error fetching available riders:", requestError);
        if (active) setActionError(requestError instanceof Error ? requestError.message : "Could not load available riders.");
      } finally {
        if (active) setRidersLoading(false);
      }
    }
    void fetchAvailableRiders();
    return () => { active = false; };
  }, [selectedParcel]);

  async function fetchParcelDetails(parcel: Parcel) {
    await fetchParcelDetailsByTrackingNumber(parcel.trackingNumber);
  }

  async function fetchParcelDetailsByTrackingNumber(trackingNumber: string) {
    setDetails(null);
    setDetailsLoading(true);
    setActionError(null);
    try {
      // GET /admin/parcels/tracking/:trackingNumber
      const response = await fetch(`${API_URL}/admin/parcels/tracking/${encodeURIComponent(trackingNumber.trim())}`, { credentials: "include" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to fetch parcel details: ${response.status}`);
      setDetails(result.data);
    } catch (requestError) {
      console.error("Error fetching parcel details:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not load parcel details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  function lookupTrackingNumber(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trackingLookup.trim()) void fetchParcelDetailsByTrackingNumber(trackingLookup);
  }

  async function assignRider(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedParcel || !selectedRiderId) return;
    setAssigning(true);
    setActionError(null);
    try {
      // POST /admin/parcels/:parcelId/assign
      const response = await fetch(`${API_URL}/admin/parcels/${encodeURIComponent(selectedParcel.id)}/assign`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riderId: selectedRiderId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to assign rider: ${response.status}`);
      setSelectedParcel(null);
      setSelectedRiderId("");
      setNotice("Rider assignment sent.");
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      console.error("Error assigning rider:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not assign rider.");
    } finally {
      setAssigning(false);
    }
  }

  async function cancelParcel(parcel: Parcel) {
    const internalNote = window.prompt("Add an internal note for cancelling this parcel:");
    if (internalNote === null) return;
    if (!internalNote.trim()) {
      setActionError("An internal note is required to cancel a parcel.");
      return;
    }
    setActionLoadingId(parcel.id);
    setActionError(null);
    try {
      // PATCH /admin/parcels/:parcelId/status
      const response = await fetch(`${API_URL}/admin/parcels/${encodeURIComponent(parcel.id)}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Cancelled", internalNote: internalNote.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to cancel parcel: ${response.status}`);
      setNotice("Parcel cancelled.");
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      console.error("Error cancelling parcel:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not cancel parcel.");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Operations</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Parcels</h1>
        <p className="mt-2 text-sm text-slate-500">Review shipments, assign riders and cancel eligible parcels.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{loading ? "Loading parcels..." : `${total} parcels`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option value="">All statuses</option>{["Pending", "Picked Up", "In Transit", "Out for Delivery", "Delivered", "Failed", "Cancelled"].map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search tracking number..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-64" />
            <form onSubmit={lookupTrackingNumber} className="flex gap-2">
              <input aria-label="Look up tracking number" value={trackingLookup} onChange={(event) => setTrackingLookup(event.target.value)} placeholder="Look up tracking number" className="h-10 min-w-0 rounded-xl border border-slate-200 px-3 text-sm sm:w-52" />
              <button type="submit" disabled={!trackingLookup.trim() || detailsLoading} className="h-10 rounded-xl border border-teal-200 px-3 text-sm font-medium text-teal-800 disabled:opacity-50">Lookup</button>
            </form>
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
        {actionError && !selectedParcel && !details && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Tracking number", "Sender", "Recipient", "Destination", "Status", "Expected delivery", "Actions"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {parcels.map((parcel) => <tr key={parcel.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 font-medium text-slate-800">{parcel.trackingNumber}</td><td className="px-5 py-3.5 text-slate-700">{parcel.senderName}</td><td className="px-5 py-3.5 text-slate-700">{parcel.recipientName || "—"}</td><td className="px-5 py-3.5 text-slate-700">{parcel.destinationCity || "—"}</td><td className="px-5 py-3.5 text-slate-700">{parcel.currentStatus}</td><td className="px-5 py-3.5 text-slate-700">{parcel.expectedDeliveryAt || "—"}</td>
                <td className="px-5 py-3.5 text-right"><div className="flex justify-end gap-2"><button type="button" onClick={() => void fetchParcelDetails(parcel)} className="rounded-lg border px-3 py-1.5 text-xs">Details</button>{["Pending", "Failed"].includes(parcel.currentStatus) && !Boolean(parcel.hasActiveAssignment) && <button type="button" onClick={() => { setSelectedParcel(parcel); setRiders([]); setSelectedRiderId(""); setActionError(null); setNotice(null); }} className="rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-800">Assign</button>}{!["Delivered", "Cancelled"].includes(parcel.currentStatus) && <button type="button" disabled={actionLoadingId === parcel.id} onClick={() => void cancelParcel(parcel)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-700 disabled:opacity-50">{actionLoadingId === parcel.id ? "Saving..." : "Cancel"}</button>}</div></td>
              </tr>)}
              {!loading && parcels.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">{error ? "Parcels are unavailable." : "No parcels found."}</td></tr>}
              {loading && <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">Loading parcels...</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Page {totalPages ? page : 0} of {totalPages}</span><div className="flex gap-2"><button type="button" disabled={loading || page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button type="button" disabled={loading || page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div>
        </div>
      </section>

      {selectedParcel && <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 p-4">
        <section className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
          <div className="mb-4 flex justify-between"><div><h2 className="font-semibold">Assign a rider</h2><p className="mt-1 text-sm text-slate-500">{selectedParcel.trackingNumber}</p></div><button type="button" onClick={() => setSelectedParcel(null)} className="text-sm text-slate-500">Close</button></div>
          {actionError && <p role="alert" className="mb-3 text-sm text-red-700">{actionError}</p>}
          <form onSubmit={assignRider} className="space-y-4">
            <label className="block text-sm font-medium">Available rider<select value={selectedRiderId} onChange={(event) => setSelectedRiderId(event.target.value)} required disabled={ridersLoading || riders.length === 0} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3"><option value="">{ridersLoading ? "Loading riders..." : "Select a rider"}</option>{riders.map((rider) => <option key={rider.userId} value={rider.userId}>{rider.name} ({rider.riderCode})</option>)}</select></label>
            {!ridersLoading && riders.length === 0 && !actionError && <p className="text-sm text-slate-500">No available riders found.</p>}
            <button type="submit" disabled={assigning || !selectedRiderId} className="h-10 w-full rounded-xl bg-teal-700 text-sm font-semibold text-white disabled:opacity-50">{assigning ? "Assigning..." : "Send assignment"}</button>
          </form>
        </section>
      </div>}

      {(details || detailsLoading) && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setDetails(null)}>
        <section role="dialog" aria-modal="true" aria-labelledby="parcel-details-title" className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white p-5 shadow-xl" onClick={(event) => event.stopPropagation()}>
          <div className="mb-4 flex justify-between"><div><h2 id="parcel-details-title" className="font-semibold">Parcel details</h2>{details && <p className="mt-1 text-sm text-slate-500">{display(details.parcel.trackingNumber)}</p>}</div><button type="button" onClick={() => setDetails(null)} className="text-sm text-slate-500">Close</button></div>
          {detailsLoading ? <p className="text-sm text-slate-500">Loading parcel details...</p> : details && <>
            <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {([
                ["Status", details.parcel.currentStatus],
                ["Sender", details.parcel.senderName],
                ["Sender email", details.parcel.senderEmail],
                ["Pickup", `${display(details.parcel.pickupContactName)} · ${display(details.parcel.pickupCity)}`],
                ["Recipient", details.parcel.recipientContactName],
                ["Destination", details.parcel.recipientCity],
                ["Weight", details.parcel.weightKg],
                ["Delivery fee", details.parcel.deliveryFee],
                ["Expected delivery", details.parcel.expectedDeliveryAt],
              ] as [string, unknown][]).map(([label, value]) => <div key={label}><dt className="text-xs font-medium uppercase text-slate-500">{label}</dt><dd className="mt-1 break-words text-slate-800">{display(value)}</dd></div>)}
            </dl>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <section><h3 className="mb-2 text-sm font-semibold">Assignment history</h3><div className="space-y-2">{details.assignments.length ? details.assignments.map((item, index) => <article key={display(item.id) || index} className="rounded-xl border border-slate-200 p-3 text-sm"><p className="font-medium">{display(item.riderName)} · {display(item.assignmentStatus)}</p><p className="mt-1 text-xs text-slate-500">Assigned by {display(item.assignedByName)} · accepted {display(item.acceptedAt)}</p></article>) : <p className="text-sm text-slate-500">No assignments.</p>}</div></section>
              <section><h3 className="mb-2 text-sm font-semibold">Parcel timeline</h3><div className="space-y-2">{details.events.length ? details.events.map((item, index) => <article key={display(item.id) || index} className="rounded-xl border border-slate-200 p-3 text-sm"><p className="font-medium">{display(item.eventType)} · {display(item.newStatus)}</p><p className="mt-1 text-xs text-slate-500">{display(item.actorName)} · {display(item.createdAt)}</p>{item.publicMessage ? <p className="mt-2 text-slate-600">{display(item.publicMessage)}</p> : null}</article>) : <p className="text-sm text-slate-500">No events recorded.</p>}</div></section>
              <section><h3 className="mb-2 text-sm font-semibold">Complaints</h3><div className="space-y-2">{details.complaints.length ? details.complaints.map((item, index) => <article key={display(item.id) || index} className="rounded-xl border border-slate-200 p-3 text-sm"><p className="font-medium">{display(item.category)} · {display(item.status)}</p><p className="mt-1 text-xs text-slate-500">{display(item.submitterName)} · {display(item.contactEmail)}</p></article>) : <p className="text-sm text-slate-500">No complaints.</p>}</div></section>
              <section><h3 className="mb-2 text-sm font-semibold">Delivery codes and tracking</h3><p className="text-sm text-slate-500">{details.deliveryOtps.length} delivery code record(s), {details.locations.length} location update(s).</p></section>
            </div>
          </>}
        </section>
      </div>}
    </div>
  );
}
