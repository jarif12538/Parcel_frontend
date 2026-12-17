'use client';
import { useState, useEffect } from "react";
import { Button } from "@base-ui/react/button";
import SingleUserId from "./single_user_id";

type users = {
    id: string;
    name: string;
    email: string;
    role: string;
    accountStatus: string;
    emailVerified: boolean;
    createdAt: string;
}

export default function Users() {
    const [Users, setUsers] = useState<users[]>([]);
    const [showUsers, setShowUsers] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/users`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch users: ${response.status}`);
                }
                const data = await response.json();
                setUsers(data.data);
            } catch (error) {
                console.error('Error fetching data:', error);
                setError("Could not load users. Make sure the backend is running and try again.");
            }
        }

        fetchData();
    }, []);

    return (
      <>
            <SingleUserId />

        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100">
            <h1 className="text-4xl font-bold mb-4">Users List</h1>
            <Button onClick={() => setShowUsers(!showUsers)} className="mb-4">
                {showUsers ? 'Hide Users' : 'Show Users'}
            </Button>
            {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
            {showUsers && (
                <div className="flex flex-col w-full max-w-2xl">
                    {Users.length === 0 && !error && <p>No users found.</p>}
                    {Users.map((user) => (
                        <div key={user.id} className="bg-white shadow-md rounded-lg p-6 mb-4">
                            {Object.entries(user).map(([key, value]) => (
                                <div key={key} className="mb-2">
                                    <strong>{key}:</strong> {value}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
      </>
    );
}