'use client';
import { authClient } from '@/lib/auth-client';
import { useState } from 'react';
import Link from 'next/link';
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

const passwordPattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!*?&])[A-Za-z\d@$!*?&]{8,}$/;

export default function SignUp() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);



  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!passwordPattern.test(password)) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, a number, and one of @$!*?&.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { error: signupError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (signupError) {
        setError(signupError.message ?? 'An unexpected error occurred. Please try again.');
        return;
      }

      router.push('/');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not reach the backend. Please try again.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-100/70 via-teal-50/40 to-cyan-100/60 px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-100/0 via-slate-100/50 to-teal-50/70 shadow-2xl shadow-cyan-950/40 md:grid-cols-[1.1fr_0.9fr]">
        {/* Left Form Section */}
        <div className="p-7 sm:p-10 lg:p-14">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-600">
            Get started
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-2 text-slate-500">
            Join your organization workspace and start collaborating.
          </p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="relative">
              <User
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Enter your name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15"
              />
            </div>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="email"
                placeholder="E-mail"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15"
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
                placeholder="8+ chars, upper/lowercase, number, symbol"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button // Sign Up Button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-900 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-500/20"
            >{loading ? 'Creating Account...' : 'SIGN UP'}
            
            </button>
                      {/* this is the Error Message  */}
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link
              href="/sign_in"
              className="font-semibold text-cyan-600 hover:text-cyan-700 hover:underline"
            >
              Sign In
            </Link>
          </p>
          <p className="mt-3 text-center text-sm text-slate-500">
            Want to deliver with Parcel Flow?{' '}
            <Link href="/rider/signup" className="font-semibold text-teal-700 hover:underline">
              Apply as a rider
            </Link>
          </p>
        </div>

        {/* Right Brand Panel */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-teal-400 via-teal-600 to-emerald-800 text-white md:flex md:flex-col md:justify-between lg:p-14">
          <div className="relative z-10">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-50">
              PARCELFLOW
            </p>
            <h2 className="mt-20 max-w-sm text-4xl font-bold leading-tight lg:text-5xl">
              Every parcel has a story. Follow it all the way home.
            </h2>
            <p className="mt-5 max-w-sm text-lg leading-8 text-blue-50">
              From pickup handoff to doorstep arrival, keep every parcel’s
              progress and delivery details in clear view.
            </p>
          </div>
          <p className="relative z-10 text-sm text-blue-50">
            Every handoff, one step closer.
          </p>
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[3rem] border-white/15" />
        </div>
      </div>
    </main>
  );
}
