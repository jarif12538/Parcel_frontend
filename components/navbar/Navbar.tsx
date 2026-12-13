'use client';

import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function NavMain() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <nav className="navbar bg-teal-900 text-white shadow-sm" aria-label="Main navigation">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost text-white hover:bg-teal-800 lg:hidden">
            <svg
              aria-label="Menu"
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
          </div>
          <ul
            tabIndex={-1}
            className="menu menu-sm dropdown-content z-1 mt-3 w-52 rounded-box bg-white p-2 text-teal-950 shadow-lg"
          >
            <li><Link className="hover:bg-teal-50" href="/">Home</Link></li>
            <li><Link className="hover:bg-teal-50" href="/send-parcel">Send a parcel</Link></li>
            <li><Link className="hover:bg-teal-50" href="/Track">Track</Link></li>
            <li><Link className="hover:bg-teal-50" href="/Users">Users</Link></li>
            <li><Link className="hover:bg-teal-50" href="/Contact">Contact</Link></li>
            <li><Link className="hover:bg-teal-50" href="/About">About</Link></li>
          </ul>
        </div>
        <Link
          href="/"
          className="btn btn-ghost flex gap-2 px-2 text-lg text-white hover:bg-teal-800 sm:px-3 sm:text-xl"
        >
          <Image
            src="/svg/parcelflow-icon.svg"
            alt=""
            width={70}
            height={27}
            priority
          />
          <span className="ffont-sans">Parcel Flow</span>
        </Link>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 text-white">
          <li><Link className="hover:bg-teal-800" href="/">Home</Link></li>
          <li><Link className="hover:bg-teal-800" href="/send-parcel">Send a parcel</Link></li>
          <li><Link className="hover:bg-teal-800" href="/Track">Track</Link></li>
          <li><Link className="hover:bg-teal-800" href="/Users">Users</Link></li>
          <li><Link className="hover:bg-teal-800" href="/Contact">Contact</Link></li>
          <li><Link className="hover:bg-teal-800" href="/About">About</Link></li>
        </ul>
      </div>
      <div className="navbar-end">
        <Link
          href={session ? "/send-parcel" : "/sign_in"}
          className="btn m-4 border-white bg-white px-3 text-sm text-teal-900 hover:bg-teal-800 hover:text-white sm:px-4"
        >
          {isPending ? "Loading..." : session ? "Send a parcel" : "Sign in"}
        </Link>
      </div>
    </nav>
  );
}