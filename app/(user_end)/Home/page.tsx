'use client'
import { Button } from "@base-ui/react/button";
import { div, object } from "motion/react-m";
import { useState } from "react";

/*
const User = [
        {
            id: 1,
            names: "jarif",
            age: 25,
            email: "jarif@example.com"
        },
        {
            id: 2,
            names: "Alice",
            age: 30,
            email: "alice@example.com"
        },
        {
            id: 3,
            names: "Bob",
            age: 35,
            email: "bob@example.com"
        }

    ];

export default function Information() {
    const [selectedUser, setSelectedUser] = useState("");

    return (
        <div className="m-4 mt-4 bg-green-300 flex flex-col p-6 rounded-lg">

            <h1 className="text-xl font-bold">Now Showing User Information:{selectedUser}</h1>
            <div className="flex gap-4 mt-4"> 
                {User.map((Person) => (
                    <div  className="gap-4 flex flex-col bg-white p-4 rounded-lg mt-2"
                    key={Person.id}
                    onClick={() => setSelectedUser(Person.names)}>

                    <h2>{Person.names}</h2>
                    <p>Age: {Person.age}</p>
                    <p>Email: {Person.email}</p>
                    </div>
                ))}
            </div>


            
        </div>
    )
}
*/
/*
                {posts.map(a => (
                    <li key={a.id} >
                        {a.trackingNumber}
                        {a.Sender_name}
                        {a.sender_mail}
                        {a.weightKg}
                        {a.deliveryFee}
                        {a.currentStatus}
                        {a.pickup_User_name}
                        {a.pickup_user_phone}
                        {a.pickup_user_address}
                        {a.pickup_user_city}
                        {a.reciver_User_name}
                        {a.reciver_user_phone}
                        {a.reciver_user_address}
                        {a.reciver_user_city}
                        {a.expectedDeliveryAt}
                    </li>
                ))}
*/


type info1 = {
    id: string;
    name: string;
    email: string;
    role: string;
    accountStatus: string;
    emailVerifiedAt: string;
    createdAt: string;
}


export default function GetPosts() {
    const [parcelId, setParcelId] = useState("");
    const [Parcel, setParcel] = useState <info1[]>([]);
    const [loading, setLoading] = useState(false);

    async function fetchParcel() {
        if (!parcelId.trim()) return; // Return early if parcelId is empty or only whitespace
        
        
        setLoading(true);
        setParcel([]); // Clear previous parcel data before fetching new data

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/users/${parcelId}`);
            if (!response.ok) {
                throw new Error("Parcel not found");
            }
            const result = await response.json();
            setParcel(result.data);
        } catch (error) {
            console.error(error);
            setParcel([]); // Clear parcel data on error
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="m-3 mt-4 bg-green-300 flex flex-col p-4 rounded-lg">
            <div className="flex gap-4 mt-4">
                <input
                    type="text"
                    value={parcelId}
                    onChange={(e) => setParcelId(e.target.value)}
                    placeholder="Enter Parcel ID"
                    className="border p-2 rounded"
                />
                <Button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" 
                    onClick={fetchParcel} disabled={loading}>
                    {loading ? "Loading..." : "Fetch Parcel"}
                </Button>

                {Parcel.length > 0 && (
                    <div className="mt-4">
                        {Parcel.map((parcel) => (
                        <div 
                            key={parcel.id}
                            className="bg-white p-2 rounded-lg mt-2"
                        >
                            {Object.entries(parcel).map(([key, value]) => (
                                <p key={key}>
                                    <strong>{key}:</strong> {String(value)}
                                </p>
                            ))}
                        </div>
                    ))}
                    </div>
                )}
            </div>
        </div>
    );
}

/*
export default function GetPosts() {
    const [parcelId, setParcelId] = useState("");
    const [Parcel, setParcel] = useState <info1[]>([]);
    const [loading, setLoading] = useState(false);

    async function fetchParcel() {
        if (!parcelId.trim()) return; // Return early if parcelId is empty or only whitespace
        


        setLoading(true);
        setParcel([]); // Clear previous parcel data before fetching new data

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/users/${parcelId}`);
            if (!response.ok) {
                throw new Error("Parcel not found");
            }
            const result = await response.json();
            setParcel(result.data);
        } catch (error) {
            console.error(error);
            setParcel([]); // Clear parcel data on error
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="m-3 mt-4 bg-green-300 flex flex-col p-4 rounded-lg">
            <div className="flex gap-4 mt-4">
                <input
                    type="text"
                    value={parcelId}
                    onChange={(e) => setParcelId(e.target.value)}
                    placeholder="Enter Parcel ID"
                    className="border p-2 rounded"
                />
                <Button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" 
                    onClick={fetchParcel} disabled={loading}>
                    {loading ? "Loading..." : "Fetch Parcel"}
                </Button>

                {Parcel.length > 0 && (
                    <div className="mt-4">
                        {Parcel.map((parcel) => (
                        <div 
                            key={parcel.id}
                            className="bg-white p-2 rounded-lg mt-2"
                        >
                            {Object.entries(parcel).map(([key, value]) => (
                                <p key={key}>
                                    <strong>{key}:</strong> {String(value)}
                                </p>
                            ))}
                        </div>
                    ))}
                    </div>
                )}
            </div>
        </div>
    );
}
    */