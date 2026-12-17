'use client';



export default function CreateUserPage() {
    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();

        const from = e.currentTarget;
        const formData = new FormData(from);

        const data = Object.fromEntries(formData.entries());

        console.log(data);

        const response = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        const result = await response.json();

        console.log("Status:", response.status);
        console.log("Response:", result);

        if (!response.ok) {
            console.error('Failed to create user');
            return;
        }
        console.log('User created successfully');
        from.reset();
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <div className="px-4 py-4 card bg-base-100 w-96 shrink-0 shadow-2xl">
            <h1 className="text-2xl font-bold mb-4">Create User</h1>
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <div className="mb-4">
                    <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Name</label>
                    <input type="text" name="name" id="name" required className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" />
                </div>
                <div className="mb-4">
                    <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                    <input type="email" name="email" id="email" required className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" />
                </div>
                <div className="mb-4">
                    <label htmlFor="password" className="block text-gray-700 text-sm font-bold mb-2">Password</label>
                    <input type="password" name="password" id="password" required className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" />
                </div>
                <div className="mb-4">
                    <label htmlFor="role" className="block text-gray-700 text-sm font-bold mb-2">Role</label>
                    <select name="role" id="role" required className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                        <option value="">Select a role</option>
                        <option value="user">User</option>
                    </select>
                </div   >
                <div className="flex items-center justify-between">
                    <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">Create User</button>
                </div>
            </form>
            </div>
        </div>
    );
}