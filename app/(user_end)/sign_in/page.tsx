'use client';
import { authClient } from '@/lib/auth-client';
import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:5000';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data, error: signInError } = await authClient.signIn.email({ email, password });
      if (signInError) throw new Error(signInError.message ?? 'An unexpected error occurred. Please try again.');

      if (
        data?.user &&
        'role' in data.user &&
        typeof data.user.role === 'string' &&
        data.user.role.toLowerCase() === 'admin'
      ) {
        router.push('/admin_end');
        return;
      }

      const riderResponse = await fetch(`${API_URL}/riders/me`, { credentials: 'include' });
      if (riderResponse.ok) {
        router.push('/rider');
        return;
      }
      if (riderResponse.status !== 404) {
        const result = await riderResponse.json();
        throw new Error(result.message || 'Could not verify your account type. Please try again.');
      }

      router.push('/send-parcel');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-teal-100/70 via-teal-50/40 to-cyan-100/60 px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-linear-to-br from-teal-100/0 via-slate-100/50 to-teal-50/70 shadow-2xl shadow-cyan-950/40 md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-linear-to-br from-teal-400 via-teal-600 to-emerald-800 p-10 text-white md:flex md:flex-col md:justify-between lg:p-14">
          <div className="relative z-10">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-50">
              Parcel Flow
            </p>
            <h1 className="mt-20 max-w-sm text-4xl font-bold leading-tight lg:text-5xl">
              Welcome back to your delivery dashboard.
            </h1>
            <p className="mt-5 max-w-sm text-lg leading-8 text-teal-50">
              Keep your parcels, pickups and delivery updates moving smoothly
              from one doorstep to the next.
            </p>
          </div>
          <p className="relative z-10 text-sm text-teal-50">
            Every handoff, one step closer.
          </p>
          <div className="absolute -bottom-24 -left-20 size-72 rounded-full border-[3rem] border-white/15" />
        </div>

        <div className="p-7 sm:p-10 lg:p-14">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
            Secure Access
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-slate-500">
            Enter your details to view and manage your deliveries.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="email"
                aria-label="Email address"
                placeholder="Email address"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15"
              />
            </div>

            <div className="relative">
              <Lock
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                aria-label="Password"
                placeholder="Password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-teal-800"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-teal-800 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-teal-900 focus:outline-none focus:ring-4 focus:ring-teal-600/20"
            >
              {loading ? 'Signing In...' : 'SIGN IN'}
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}

          <p className="mt-7 text-center text-sm text-slate-500">
            New to Parcel Flow?{' '}
            <Link
              href="/Sign_up"
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Create an account
            </Link>
          </p>
          <p className="mt-3 text-center text-sm text-slate-500">
            Rider? Use this sign-in too.{' '}
            <Link href="/rider/signup" className="font-semibold text-teal-700 hover:underline">
              Apply here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}


{/* const { data, error } = await authClient.signIn.email({ email, password });
if (error) {
  setLoading(false);
  return setError(error.message ?? 'An unexpected error occurred. Please try again.');
}

// Redirect based on user role
if (data?.user?.role === 'rider') {
  router.push('/rider/deliveries');
} else if (data?.user?.role === 'admin') {
  router.push('/admin');
} else {
  router.push('/');
}
*/}