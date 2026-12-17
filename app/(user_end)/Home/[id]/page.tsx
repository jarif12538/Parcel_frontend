
import { Suspense } from "react";
import Loading from "./loading";


type item = {
    "id": string,
    "name": string,
    "email": string,
    "role": string,
    "accountStatus": string,
    "emailVerifiedAt": string
}

export default async function Home({ params, }: {
    params : Promise<{ id: string }>
}) {
    const { id } = await params;
    const data = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:5000"}/users/${id}`).then(res => res.json());
    console.log(data);

    return(
        <Suspense fallback={<Loading />}>
            <div>Hello {id}</div>
            <p>{/*JSON.stringify(data)*/}</p>

            {data.data.map((e: item  ) => (
                <div key={e.id}>
                    <p>{e.name}</p>
                    <p>{e.email}</p>
                    <p>{e.role}</p>
                    <p>{e.accountStatus}</p>
                    <p>{e.emailVerifiedAt}</p>
                </div>
            ))}

        </Suspense>
    )
}