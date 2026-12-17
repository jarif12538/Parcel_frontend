'use client';
import { useState } from "react";
import { Button } from "@base-ui/react/button";


type Users = {
    id: string;
    name: string;
    email: string;
    role: string;
    accountStatus: string;
    emailVerified: boolean;
    createdAt: string;
}

export default function SingleUserId() {
    const [UserId, setUserId] = useState("");
    const [user, setUser] = useState<Users[]>([]);
    const [error, setError] = useState<string | null>(null);

    async function fetchUserData() {
        if (!UserId.trim()) return; // Return early if UserId is empty or only whitespace

        try {
            setError(null);
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/users/${UserId}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch user: ${response.status}`);
            }
            const data = await response.json();
            setUser(data.data);
        } catch (error) {
            console.error('Error fetching user data:', error);
            setUser([]);
            setError("Could not find that user. Check the ID and make sure the backend is running.");
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100">
            <h1 className="text-4xl font-bold mb-4">Get User by ID</h1>
            <input
                type="text"
                placeholder="Enter User ID"
                value={UserId}
                onChange={(e) => setUserId(e.target.value)}
                className="mb-4 p-2 border border-gray-300 rounded"
            />
            <Button onClick={fetchUserData} className="mb-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Fetch User
            </Button>
            {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
            {user.length > 0 && (
                <div className="flex flex-col w-full max-w-2xl">
                    {user.map((u) => (
                        <div key={u.id} className="bg-white shadow-md rounded-lg p-6 mb-4">
                            {Object.entries(u).map(([key, value]) => (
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