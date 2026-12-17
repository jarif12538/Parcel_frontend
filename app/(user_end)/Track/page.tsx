'use client'

import { useState ,useEffect, useRef } from "react";
import { Button } from "@base-ui/react/button";

type Parcel = {
    id: string;
    trackingNumber: string;
    weightKg: string;
    deliveryFee: string;
    currentStatus: string;
    senderId: string;
    Sender_name: string;
    sender_mail: string;
    pickup_User_name: string;
    pickup_user_phone: string;
    pickup_user_address: string;
    pickup_user_city: string;
    reciver_User_name: string;
    reciver_user_phone: string;
    reciver_user_address: string;
    reciver_user_city: string;
    expectedDeliveryAt: string;
}

export default function TrackId() {
  const trackingInputRef = useRef<HTMLInputElement>(null);
  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    const numberFromUrl = new URLSearchParams(window.location.search).get("trackingNumber");
    if (numberFromUrl && trackingInputRef.current) {
      trackingInputRef.current.value = numberFromUrl;
    }
  }, []);

  async function trackParcel() {
    const number = trackingInputRef.current?.value.trim() ?? "";
    if (!number) return;

    setLoading(true);
    setError("");
    setParcel(null);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/parcels/tracking/${encodeURIComponent(number)}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Parcel not found");
      setParcel(result.data[0]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not find that parcel.");
    } finally {
      setLoading(false);
    }
  }

  /* Previous all-parcels fetch, retained for reference:
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/parcels`);
        const data = await response.json();
        setIDNumber(data.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchData();
  }, []);
  */

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100">
      <h1 className="text-4xl font-bold mb-4">Track Your Parcel</h1>
      <form
        className="flex w-full max-w-2xl gap-2 mb-4"
        onSubmit={(event) => {
          event.preventDefault();
          void trackParcel();
        }}
      >
        <input
          ref={trackingInputRef}
          placeholder="Enter tracking number"
          aria-label="Tracking number"
          className="min-w-0 flex-1 rounded border border-gray-300 bg-white px-4 py-2"
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Track"}
        </Button>
      </form>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      {parcel && (
        <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-md">
          {Object.entries(parcel).map(([key, value]) => (
            <div key={key} className="mb-2">
              <strong>{key}:</strong> {value}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}