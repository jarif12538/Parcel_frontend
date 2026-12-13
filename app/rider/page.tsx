'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

const API_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:5000';

type RiderProfile = {
  riderCode: string;
  approvalStatus: string;
  availability: 'available' | 'unavailable';
  serviceAreas: string;
  VEHICLE_TYPE: string;
  name: string;
  email: string;
};

type Assignment = {
  id: string;
  parcelId: string;
  trackingNumber: string;
  currentStatus: string;
  expectedDeliveryAt: string | null;
  weightKg: number;
  deliveryFee: number;
  assignmentStatus: 'awaiting_response' | 'accepted';
  pickupContactName: string | null;
  pickupPhone: string | null;
  pickupAddressLine: string | null;
  pickupCity: string | null;
  recipientContactName: string | null;
  recipientPhone: string | null;
  recipientAddressLine: string | null;
  recipientCity: string | null;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Request failed. Please try again.');
  return result.data as T;
}

const nextStatus: Record<string, string> = {
  assigned: 'Picked Up',
  'picked up': 'In Transit',
  'in transit': 'Out for Delivery',
  'out for delivery': 'Delivered',
};

export default function RiderDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace('/sign_in');
      return;
    }

    let active = true;
    async function loadDashboard() {
      try {
        const profiles = await request<RiderProfile[]>('/riders/me');
        const riderProfile = profiles[0];
        if (!riderProfile) throw new Error('No rider application is linked to this account. Apply as a rider first.');
        if (!active) return;
        setProfile(riderProfile);
        if (riderProfile.approvalStatus.toLowerCase() === 'approved') {
          const rows = await request<Assignment[]>('/parcel-assign/mine');
          if (active) setAssignments(rows);
        }
      } catch (requestError) {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load your rider dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadDashboard();
    return () => { active = false; };
  }, [isPending, session, router]);

  async function reloadAssignments() {
    const rows = await request<Assignment[]>('/parcel-assign/mine');
    setAssignments(rows);
  }

  async function setAvailability() {
    if (!profile) return;
    setActionId('availability');
    setError('');
    setNotice('');
    const availability = profile.availability === 'available' ? 'unavailable' : 'available';
    try {
      const updated = await request<RiderProfile>('/riders/me/availability', {
        method: 'PATCH',
        body: JSON.stringify({ availability }),
      });
      setProfile({ ...profile, availability: updated.availability });
      setNotice(`You are now ${updated.availability}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update availability.');
    } finally {
      setActionId(null);
    }
  }

  async function respondToOffer(assignment: Assignment, action: 'accept' | 'reject') {
    setActionId(assignment.id);
    setError('');
    setNotice('');
    try {
      await request(`/parcel-assign/${encodeURIComponent(assignment.id)}/${action}`, {
        method: 'POST',
        ...(action === 'reject' && { body: JSON.stringify({ reason: 'Rider declined the offer.' }) }),
      });
      await reloadAssignments();
      setNotice(action === 'accept' ? 'Parcel accepted and added to your active deliveries.' : 'Parcel offer declined.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update this assignment.');
    } finally {
      setActionId(null);
    }
  }

  async function advanceDelivery(assignment: Assignment) {
    const status = nextStatus[assignment.currentStatus.toLowerCase()];
    if (!status) return;
    setActionId(assignment.id);
    setError('');
    setNotice('');
    try {
      await request(`/parcel-assign/${encodeURIComponent(assignment.id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, publicMessage: `Parcel status updated to ${status}.` }),
      });
      await reloadAssignments();
      setNotice(`Delivery updated: ${status}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update delivery status.');
    } finally {
      setActionId(null);
    }
  }

  async function signOut() {
    await authClient.signOut();
    router.push('/sign_in');
  }

  const riderApproved = profile?.approvalStatus.toLowerCase() === 'approved';

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">Parcel Flow / Rider</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-950">Delivery desk</h1>
            {profile && <p className="mt-1 text-sm text-slate-600">{profile.name} · {profile.riderCode}</p>}
          </div>
          <button type="button" onClick={() => void signOut()} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign out</button>
        </header>

        {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-5 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">{notice}</p>}

        {loading ? (
          <p className="py-16 text-center text-slate-600">Loading rider dashboard...</p>
        ) : profile && !riderApproved ? (
          <section className="mt-8 border-l-4 border-amber-500 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-800">Application {profile.approvalStatus}</p>
            <h2 className="mt-2 text-xl font-bold text-slate-950">Your profile is awaiting admin approval.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Delivery offers and availability controls will appear here after your rider application is approved.</p>
            <p className="mt-4 text-sm text-slate-600">Vehicle: {profile.VEHICLE_TYPE} · Service areas: {profile.serviceAreas}</p>
          </section>
        ) : profile ? (
          <>
            <section className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 pb-5">
              <div>
                <p className="text-sm text-slate-500">Current availability</p>
                <p className="mt-1 text-lg font-semibold capitalize text-slate-950">{profile.availability}</p>
              </div>
              <button type="button" onClick={() => void setAvailability()} disabled={actionId === 'availability'} className="rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60">
                {actionId === 'availability' ? 'Updating...' : profile.availability === 'available' ? 'Go unavailable' : 'Go available'}
              </button>
            </section>

            <section className="mt-7">
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-300 pb-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Admin assignments</p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-950">Recent delivery parcels</h2>
                </div>
                <p className="text-sm text-slate-500">{assignments.length} parcel{assignments.length === 1 ? '' : 's'}</p>
              </div>
              {assignments.length === 0 ? (
                <p className="py-12 text-center text-slate-600">No parcels have been assigned to you yet.</p>
              ) : (
                <div className="divide-y divide-slate-300">
                  {assignments.map((assignment) => {
                    const isOffer = assignment.assignmentStatus === 'awaiting_response';
                    const next = nextStatus[assignment.currentStatus.toLowerCase()];
                    return (
                      <article key={assignment.id} className="py-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-sm font-semibold text-teal-900">{assignment.trackingNumber}</p>
                            <h3 className="mt-1 text-lg font-bold text-slate-950">{assignment.currentStatus}</h3>
                          </div>
                          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{isOffer ? 'Offer' : 'Accepted'}</span>
                        </div>
                        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                          <div className="border-l-2 border-teal-700 pl-3">
                            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Pickup</p>
                            <p className="mt-1 font-semibold text-slate-900">{assignment.pickupContactName || 'Pickup contact'}</p>
                            <p className="text-slate-600">{assignment.pickupAddressLine}, {assignment.pickupCity}</p>
                            {assignment.pickupPhone && <p className="text-slate-600">{assignment.pickupPhone}</p>}
                          </div>
                          <div className="border-l-2 border-amber-600 pl-3">
                            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Delivery</p>
                            <p className="mt-1 font-semibold text-slate-900">{assignment.recipientContactName || 'Recipient'}</p>
                            <p className="text-slate-600">{assignment.recipientAddressLine}, {assignment.recipientCity}</p>
                            {assignment.recipientPhone && <p className="text-slate-600">{assignment.recipientPhone}</p>}
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <p className="text-sm text-slate-500">{assignment.weightKg} kg{assignment.expectedDeliveryAt ? ` · Expected ${new Date(assignment.expectedDeliveryAt).toLocaleDateString()}` : ''}</p>
                          <div className="flex flex-wrap gap-2">
                            {isOffer ? (
                              <>
                                <button type="button" disabled={actionId === assignment.id || profile.availability !== 'available'} onClick={() => void respondToOffer(assignment, 'reject')} className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-white disabled:opacity-50">Decline</button>
                                <button type="button" disabled={actionId === assignment.id || profile.availability !== 'available'} onClick={() => void respondToOffer(assignment, 'accept')} className="rounded-lg bg-teal-800 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50">{actionId === assignment.id ? 'Saving...' : 'Accept parcel'}</button>
                              </>
                            ) : next ? (
                              <button type="button" disabled={actionId === assignment.id} onClick={() => void advanceDelivery(assignment)} className="rounded-lg bg-teal-800 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50">{actionId === assignment.id ? 'Updating...' : `Mark ${next}`}</button>
                            ) : null}
                          </div>
                        </div>
                        {isOffer && profile.availability !== 'available' && <p className="mt-2 text-right text-xs text-amber-800">Set yourself available to accept this offer.</p>}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
