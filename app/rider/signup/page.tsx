'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

const API_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:5000';
const fieldClass = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-slate-900 outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10';

export default function RiderSignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serviceAreas, setServiceAreas] = useState('');
  const [nidNumber, setNidNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<'bike' | 'E-bike' | 'Cycle'>('bike');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: signupError } = await authClient.signUp.email({ name, email, password });
      if (signupError) throw new Error(signupError.message ?? 'Could not create your account.');

      const response = await fetch(`${API_URL}/riders`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceAreas, Nid_Number: nidNumber, VEHICLE_TYPE: vehicleType }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Your account was created, but the rider application could not be submitted.');
      }
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not submit your rider application.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto grid min-h-[min(760px,calc(100vh-5rem))] max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-[0.8fr_1.2fr]">
        <section className="flex flex-col justify-between bg-teal-950 p-8 text-white sm:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">Parcel Flow / Rider network</p>
            <h1 className="mt-12 text-4xl font-bold leading-tight">Deliver with purpose.</h1>
            <p className="mt-4 max-w-sm leading-7 text-teal-100">Apply to join the rider team. Once approved, you can review delivery offers assigned by the admin.</p>
          </div>
          <Link href="/sign_in" className="mt-10 text-sm font-semibold text-teal-200 underline underline-offset-4 hover:text-white">Already applied? Sign in</Link>
        </section>

        <section className="p-6 sm:p-10">
          {submitted ? (
            <div className="flex h-full flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Application received</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">You’re in the review queue.</h2>
              <p className="mt-4 max-w-lg leading-7 text-slate-600">An admin must approve your rider profile before delivery offers become available. You can sign in to check your application status.</p>
              <button type="button" onClick={() => router.push('/sign_in')} className="mt-7 w-fit rounded-lg bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900">Go to sign in</button>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Rider application</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-950">Create your rider account</h2>
              <form onSubmit={handleSubmit} className="mt-7 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700 sm:col-span-2">Full name
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} />
                </label>
                <label className="text-sm font-medium text-slate-700 sm:col-span-2">Email address
                  <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} />
                </label>
                <label className="text-sm font-medium text-slate-700 sm:col-span-2">Password
                  <input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className={fieldClass} />
                  <span className="mt-1 block text-xs font-normal text-slate-500">Use 8+ characters with uppercase, lowercase, a number, and a special character.</span>
                </label>
                <label className="text-sm font-medium text-slate-700">National ID number
                  <input required value={nidNumber} onChange={(event) => setNidNumber(event.target.value)} className={fieldClass} />
                </label>
                <label className="text-sm font-medium text-slate-700">Vehicle
                  <select value={vehicleType} onChange={(event) => setVehicleType(event.target.value as typeof vehicleType)} className={fieldClass}>
                    <option value="bike">Bike</option>
                    <option value="E-bike">E-bike</option>
                    <option value="Cycle">Cycle</option>
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-700 sm:col-span-2">Service areas
                  <input required placeholder="For example: Dhaka North, Mirpur" value={serviceAreas} onChange={(event) => setServiceAreas(event.target.value)} className={fieldClass} />
                </label>
                {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
                <button type="submit" disabled={loading} className="rounded-lg bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900 disabled:cursor-wait disabled:opacity-60 sm:col-span-2">
                  {loading ? 'Submitting application...' : 'Create rider account'}
                </button>
              </form>
              <p className="mt-5 text-center text-sm text-slate-500">Not applying as a rider? <Link href="/Sign_up" className="font-semibold text-teal-800 hover:underline">Create a customer account</Link></p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
