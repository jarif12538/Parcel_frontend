import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  type LucideIcon,
} from "lucide-react";

const WHATSAPP_NUMBER = "8801760001883";
const TELEGRAM_USER = "couriersupport";

const contactInfo: {
  icon: LucideIcon;
  title: string;
  lines: string[];
  href?: string;
}[] = [
  {
    icon: Phone,
    title: "Hotline",
    lines: ["09600-000000", "Sat - Thu, 9 AM - 9 PM"],
    href: "tel:09600000000",
  },
  {
    icon: Mail,
    title: "Email",
    lines: ["Parcelflow@courier.com", "We reply within 24 hours"],
    href: "mailto:Parcelflow@courier.com",
  },
  {
    icon: MapPin,
    title: "Head Office",
    lines: ["House 12, Road 5, Dhanmondi", "Dhaka 1205"],
  },
];

const supportChannels: {
  name: string;
  handle: string;
  text: string;
  cta: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    name: "WhatsApp",
    handle: "+880 1760 001 883",
    text: "Fastest way to track a parcel or request a pickup.",
    cta: "Chat on WhatsApp",
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello, I need help with my parcel.")}`,
    icon: MessageCircle,
  },
  {
    name: "Telegram",
    handle: `@${TELEGRAM_USER}`,
    text: "Send us a message anytime, we are happy to help.",
    cta: "Chat on Telegram",
    href: `https://t.me/${TELEGRAM_USER}`,
    icon: Send,
  },
];

function ContactInfoCard({
  item,
}: {
  item: (typeof contactInfo)[number];
}) {
  const Icon = item.icon;
  const content = (
    <>
      <span className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-teal-50 text-brand">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mb-1.5 text-sm font-bold text-slate-950">{item.title}</h2>
      {item.lines.map((line) => (
        <p key={line} className="text-xs leading-6 text-slate-600">
          {line}
        </p>
      ))}
    </>
  );

  const className =
    "rounded-xl border border-slate-100 bg-white px-5 py-6 text-center shadow-[0_10px_30px_rgba(15,118,110,0.08)] transition hover:-translate-y-1 hover:border-teal-100";

  return item.href ? (
    <a href={item.href} className={className}>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

export default function Contact() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#effaf8] to-white py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8rem] top-[-7rem] size-80 rounded-full bg-teal-100/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <header className="mx-auto mb-12 max-w-xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-800 shadow-sm">
            <span className="size-2 rounded-full bg-teal-400" />
            Contact Us
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Chat with us directly
          </h1>
          <p className="mx-auto mt-4 max-w-[460px] text-sm leading-7 text-slate-600">
            Have a question about your parcel? Message us on WhatsApp or
            Telegram and we will reply as soon as we can.
          </p>
        </header>

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          {contactInfo.map((item) => (
            <ContactInfoCard key={item.title} item={item} />
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {supportChannels.map((channel) => {
            const Icon = channel.icon;

            return (
              <article
                key={channel.name}
                className="rounded-2xl border border-slate-100 bg-white px-6 py-8 text-center shadow-[0_10px_30px_rgba(15,118,110,0.08)] sm:px-8 sm:py-9"
              >
                <span className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-teal-50 text-brand ring-1 ring-teal-100">
                  <Icon aria-hidden="true" className="size-7" />
                </span>
                <h2 className="text-xl font-bold text-slate-950">
                  {channel.name}
                </h2>
                <p className="mt-1.5 text-[13px] text-slate-500">
                  {channel.handle}
                </p>
                <p className="mx-auto mb-6 mt-2 max-w-sm text-sm leading-6 text-slate-600">
                  {channel.text}
                </p>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(15,118,110,.20)] transition hover:-translate-y-0.5 hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                >
                  {channel.cta}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
