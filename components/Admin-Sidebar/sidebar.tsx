"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const ICONS = {
  home: <path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z" />,
  box: <path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" />,
  link: <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />,
  bike: <><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="M6 16l4-8h5l3 8M9 8H7" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14c2 .6 3.3 2.6 3.5 6" /></>,
  flag: <path d="M5 21V4M5 4h12l-2 4 2 4H5" />,
  bell: <path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4" />,
  log: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  back: <path d="M15 6l-6 6 6 6" />,
};

type IconName = keyof typeof ICONS;

const NAV: { group: string; items: { href: string; label: string; icon: IconName }[] }[] = [
  {
    group: "Operations",
    items: [
      { href: "/admin_end", label: "Overview", icon: "home" },
      { href: "/admin_end/parcels", label: "Parcels", icon: "box" },
      { href: "/admin_end/assignments", label: "Assignments", icon: "link" },
    ],
  },
  {
    group: "People",
    items: [
      { href: "/admin_end/rider", label: "Riders", icon: "bike" },
      { href: "/admin_end/users", label: "Users", icon: "users" },
    ],
  },
  {
    group: "Support",
    items: [
      { href: "/admin_end/complaints", label: "Complaints", icon: "flag" },
      { href: "/admin_end/notifications", label: "Notifications", icon: "bell" },
    ],
  },
  { group: "System", items: [{ href: "/admin_end/audit", label: "Audit log", icon: "log" }] },
];

function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px] shrink-0"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

export default function Sidebar() {
  const path = usePathname();
  const close = () => document.querySelector(".admin-shell")?.classList.remove("nav-open");

  useEffect(() => {
    close();
  }, [path]);

  const isActive = (href: string) => (href === "/admin_end" ? path === href : path.startsWith(href));

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        onClick={close}
        className="pointer-events-none fixed inset-0 z-30 bg-slate-950/40 opacity-0 transition-opacity group-[.nav-open]/admin-shell:pointer-events-auto group-[.nav-open]/admin-shell:opacity-100 md:hidden"
      />
      <aside className="fixed inset-y-0 left-0 z-40 flex w-[260px] -translate-x-full flex-col border-r border-slate-200 bg-white transition-transform group-[.nav-open]/admin-shell:translate-x-0 md:static md:z-auto md:h-screen md:shrink-0 md:translate-x-0">
        <Link href="/admin_end" className="flex items-center gap-3 px-6 py-6 no-underline">
          <span className="grid size-10 place-items-center rounded-xl bg-teal-700 text-lg font-bold text-white">P</span>
          <span className="min-w-0">
            <span className="block font-bold tracking-tight text-slate-900">ParcelFlow</span>
            <span className="block text-xs text-slate-500">Admin workspace</span>
          </span>
        </Link>

        <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {NAV.map((group) => (
            <div key={group.group} className="mb-5">
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {group.group}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium no-underline transition-colors ${
                        active
                          ? "bg-teal-50 text-teal-800"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon name={item.icon} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 no-underline transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <Icon name="back" />
            <span>Back to site</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
