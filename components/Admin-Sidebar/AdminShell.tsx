"use client";

import { Menu, Search } from "lucide-react";
import Sidebar from "./sidebar";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const openNavigation = () => document.querySelector(".admin-shell")?.classList.add("nav-open");

  return (
    <div className="admin-shell group/admin-shell flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={openNavigation}
              aria-label="Open navigation"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 md:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400 sm:flex">
              <Search className="size-4" />
              <span>Admin workspace</span>
            </div>
            <span className="truncate text-sm font-medium text-slate-500 sm:hidden">Admin workspace</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">Administrator</p>
              <p className="text-xs text-slate-500">Operations</p>
            </div>
            <div className="grid size-10 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">A</div>
          </div>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
