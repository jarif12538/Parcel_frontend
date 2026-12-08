'use client'

import { useState ,useEffect } from "react";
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
  const [IDNumber, setIDNumber] = useState<Parcel[]>([]);
  const [parcel, setParcel] = useState(false);


  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("http://localhost:5000/parcels");
        const data = await response.json();
        setIDNumber(data.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
      fetchData();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100">
      <h1 className="text-4xl font-bold mb-4">Track Your Parcel</h1>
      <Button onClick={() => setParcel(!parcel)} className="mb-4">
        {parcel ? 'Hide Parcel Details' : 'Show Parcel Details'}
      </Button>
      {parcel && (
        <div className="flex flex-col w-full max-w-2xl">
          {IDNumber.map((M) => (
            <div key={M.id} className="bg-white shadow-md rounded-lg p-6 not-first:my-2  mb-4">
              {Object.entries(M).map(([key, value]) => (
                <div key={key} className="mb-2">
                  <strong>{key}:</strong> {value}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}