import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import BdMap from "@/components/map/page";

const stats = [
  { value: "325k+", label: "Parcels delivered", icon: PackageCheck },
  { value: "90%", label: "Happy customers", icon: ShoppingBag },
  { value: "64 districts", label: "Nationwide coverage", icon: Truck },
];

const services = [
  {
    title: "Home Delivery",
    description: "Convenient doorstep delivery, designed around your schedule.",
    icon: ShoppingBag,
    accent: "bg-teal-50 text-teal-700",
  },
  {
    title: "Protected Parcels",
    description: "Careful handling and secure transport for every shipment.",
    icon: ShieldCheck,
    accent: "bg-amber-50 text-amber-700",
  },
  {
    title: "On-Time Delivery",
    description: "Reliable routes and clear tracking for faster arrivals.",
    icon: Clock3,
    accent: "bg-sky-50 text-sky-700",
  },
  {
    title: "Safe Shipping",
    description: "A dependable delivery experience from pickup to handoff.",
    icon: PackageCheck,
    accent: "bg-violet-50 text-violet-700",
  },
];

const benefits = [
  "Real-time parcel visibility",
  "Flexible pickup and delivery options",
  "Responsive customer support",
  "Secure handling at every step",
];

export default function Body() {
  return (
    <main className="overflow-hidden">
      <section className="relative bg-gradient-to-b from-[#effaf8] to-white">
        <div className="absolute right-[-8rem] top-[-7rem] size-80 rounded-full bg-teal-100/60 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-14 sm:px-8 md:pb-20 md:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-teal-800 shadow-sm">
                <span className="size-2 rounded-full bg-teal-400" />
                Nationwide delivery, made simple
              </div>
              <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[58px]">
                Deliver more.
                <span className="block text-brand">Worry less.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                Fast, dependable doorstep delivery across the country for
                businesses and individuals, with clear tracking every step of
                the way.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/Track"
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(15,118,110,.20)] transition hover:-translate-y-0.5 hover:bg-teal-900"
                >
                  Track a parcel
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/Contact"
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-800"
                >
                  Talk to support
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/svg/delivery.svg"
                alt="Delivery courier illustration"
                width={500}
                height={500}
                className="h-auto w-full max-w-md"
                priority
              />
            </div>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-3 md:mt-16">
            {stats.map(({ value, label, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-4 shadow-[0_8px_30px_rgba(15,23,42,.05)]"
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700">
                  <Icon className="size-5" />
                </div>
                <div>
                  <strong className="block text-lg text-slate-900">{value}</strong>
                  <span className="text-xs text-slate-500">{label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="service" className="py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-700">Our services</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
              Everything you need for reliable delivery
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ title, description, icon: Icon, accent }) => (
              <article
                key={title}
                className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,.06)] transition hover:-translate-y-1 hover:border-teal-100 hover:shadow-[0_18px_45px_rgba(15,118,110,.10)]"
              >
                <div className={`grid size-11 place-items-center rounded-xl ${accent}`}>
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-500">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="bangladesh-map"
        aria-labelledby="bangladesh-map-heading"
        className="border-y border-slate-100 bg-[#f3faf8] py-16 md:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.3fr_.7fr] lg:gap-14">
          <div className="flex justify-center lg:justify-start">
            <BdMap />
          </div>
          <div className="max-w-xl">
            <h2
              id="bangladesh-map-heading"
              className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Connected across Bangladesh.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Our delivery network reaches every corner of the country. Watch a
              parcel travel between districts and see the scale of the network
              behind every delivery.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-3">
              {[
                { value: "8", label: "Divisions" },
                { value: "64", label: "Districts" },
                { value: "495", label: "Upazilas" },
              ].map(({ value, label }) => (
                <div
                  key={label}
                  className="rounded-xl border border-teal-100 bg-white px-3 py-4 text-center shadow-sm"
                >
                  <strong className="block text-2xl font-bold tracking-tight text-teal-800 sm:text-3xl">
                    {value}
                  </strong>
                  <span className="mt-1 block text-xs font-medium text-slate-500 sm:text-sm">
                    {label}
                  </span>
                </div>
              ))}
            </div>
            <ul className="mt-6 grid gap-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Live route preview between pickup and delivery districts.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Nationwide coverage built to support reliable delivery.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Select districts on the map to preview a custom route.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="about" className="bg-slate-50 py-16 text-slate-950 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:grid-cols-2 md:gap-16">
          <div className="relative">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="grid min-h-72 place-items-center rounded-2xl bg-gradient-to-br from-[#eef8f5] to-[#e1f1ec]">
                <div className="relative">
                  <div className="absolute inset-[-1.5rem] rounded-full border border-dashed border-teal-700/20" />
                   <Image
                src="/svg/Package Delivery.svg"
                alt="Delivery courier illustration"
                width={500}
                height={500}
                className="h-auto w-full max-w-md"
                priority
              />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 right-4 rounded-xl border border-slate-100 bg-white px-4 py-3 text-slate-900 shadow-xl sm:right-8">
              <p className="text-[10px] font-bold uppercase tracking-widest text-teal-700">Delivery status</p>
              <p className="mt-1 text-sm font-bold">Right on schedule</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-700">Why Parcel Flow</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              A better delivery experience from start to finish
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600">
              We combine careful handling, modern route planning, and clear
              communication so every shipment feels effortless.
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-700" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-brand px-7 py-9 text-white shadow-[0_18px_50px_rgba(15,118,110,.16)] md:flex-row md:items-center md:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-100">Ready when you are</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Send your next parcel with confidence.</h2>
          </div>
          <Link
            href="/Contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-teal-900 transition hover:bg-amber-50"
          >
            Get in touch
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
