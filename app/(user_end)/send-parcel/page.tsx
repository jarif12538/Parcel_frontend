'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

const API_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:5000';
const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-slate-900 outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10';

type Address = {
  contactName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
};

type Quote = {
  deliveryFee: number;
  currency: string;
  locationType: string;
  chargedExtraKg: number;
};

const emptyAddress: Address = {
  contactName: '',
  phone: '',
  email: '',
  addressLine: '',
  city: '',
};

async function post<T>(path: string, body: object): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();

  if (!response.ok) {
    const fields = result.errors?.fieldErrors;
    const details = fields ? Object.values(fields).flat().join(' ') : '';
    throw new Error(details || result.message || 'Request failed. Please try again.');
  }

  return result.data as T;
}

function AddressFields({
  title,
  address,
  onChange,
}: {
  title: string;
  address: Address;
  onChange: (field: keyof Address, value: string) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-white p-5">
      <legend className="px-2 text-lg font-semibold text-slate-900">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Contact name
          <input
            required
            value={address.contactName}
            onChange={(event) => onChange('contactName', event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Phone number
          <input
            required
            type="tel"
            value={address.phone}
            onChange={(event) => onChange('phone', event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Email (optional)
          <input
            type="email"
            value={address.email}
            onChange={(event) => onChange('email', event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          City
          <input
            required
            value={address.city}
            onChange={(event) => onChange('city', event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Street address
          <input
            required
            value={address.addressLine}
            onChange={(event) => onChange('addressLine', event.target.value)}
            className={inputClass}
          />
        </label>
      </div>
    </fieldset>
  );
}

export default function SendParcelPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [pickup, setPickup] = useState(emptyAddress);
  const [recipient, setRecipient] = useState(emptyAddress);
  const [weightKg, setWeightKg] = useState('');
  const [pickupAddressId, setPickupAddressId] = useState('');
  const [recipientAddressId, setRecipientAddressId] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isPending && !session) router.replace('/sign_in');
  }, [isPending, session, router]);

  function changePickup(field: keyof Address, value: string) {
    setPickup({ ...pickup, [field]: value });
    setPickupAddressId('');
    setQuote(null);
    setError('');
  }

  function changeRecipient(field: keyof Address, value: string) {
    setRecipient({ ...recipient, [field]: value });
    setRecipientAddressId('');
    setQuote(null);
    setError('');
  }

  async function getQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setQuote(null);

    try {
      let pickupId = pickupAddressId;
      let recipientId = recipientAddressId;

      if (!pickupId) {
        const saved = await post<{ id: string }>('/address', pickup);
        pickupId = saved.id;
        setPickupAddressId(pickupId);
      }
      if (!recipientId) {
        const saved = await post<{ id: string }>('/address', recipient);
        recipientId = saved.id;
        setRecipientAddressId(recipientId);
      }

      const newQuote = await post<Quote>('/parcels/quote', {
        pickupAddressId: pickupId,
        recipientAddressId: recipientId,
        weightKg: Number(weightKg),
      });
      setQuote(newQuote);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not get a quote.');
    } finally {
      setLoading(false);
    }
  }

  async function bookParcel() {
    setLoading(true);
    setError('');

    try {
      const parcel = await post<{ trackingNumber: string }>('/parcels', {
        pickupAddressId,
        recipientAddressId,
        weightKg: Number(weightKg),
      });
      setTrackingNumber(parcel.trackingNumber);
      setQuote(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not book the parcel.');
    } finally {
      setLoading(false);
    }
  }

  if (isPending || !session) {
    return <p className="p-12 text-center text-slate-600">Checking your sign-in...</p>;
  }

  if (trackingNumber) {
    return (
      <main className="mx-auto max-w-2xl p-6 py-12">
        <h1 className="text-2xl font-bold text-emerald-900">Parcel booked!</h1>
        <p className="mt-3 text-slate-700">
          Your tracking number is <strong>{trackingNumber}</strong>.
        </p>
        <button
          type="button"
          onClick={() => router.push(`/Track?trackingNumber=${encodeURIComponent(trackingNumber)}`)}
          className="mt-5 rounded-xl bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900"
        >
          Track parcel
        </button>
      </main>
    );
  }

  return (
    <main className="bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-slate-950">Send a parcel</h1>
        <p className="mb-6 mt-2 text-slate-600">
          Enter pickup and recipient details and your parcel weight to see the delivery fee.
        </p>

        <form onSubmit={getQuote} className="space-y-5">
          <AddressFields title="Pickup details" address={pickup} onChange={changePickup} />
          <AddressFields title="Recipient details" address={recipient} onChange={changeRecipient} />

          <label className="block rounded-2xl border border-slate-200 bg-white p-5 text-sm font-medium text-slate-700">
            Parcel weight (kg)
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={weightKg}
              onChange={(event) => {
                setWeightKg(event.target.value);
                setQuote(null);
                setError('');
              }}
              className={`${inputClass} max-w-xs`}
            />
          </label>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}

          {quote && (
            <section className="rounded-2xl border border-teal-200 bg-teal-50 p-5">
              <h2 className="font-semibold text-teal-950">Delivery fee</h2>
              <p className="mt-1 text-3xl font-bold text-teal-900">
                {quote.currency} {quote.deliveryFee.toFixed(2)}
              </p>
              <p className="mt-1 text-sm text-teal-800">
                {quote.locationType === 'same_city' ? 'Same city' : 'Different city'}
              </p>
              <button
                type="button"
                onClick={bookParcel}
                disabled={loading}
                className="mt-4 rounded-xl bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
              >
                {loading ? 'Booking...' : 'Confirm parcel'}
              </button>
            </section>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {loading ? 'Please wait...' : 'Calculate delivery fee'}
          </button>
        </form>
      </div>
    </main>
  );
}
