import Image from "next/image";

const stats = [
  { value: "250k", label: "Registered Merchants" },
  { value: "2,500", label: "Delivery Personnel" },
  { value: "750", label: "Delivery Points" },
];

const whatWeDo = [
  {
    icon: "🛍️",
    title: "E-commerce Delivery",
    text: "Online orders, with cash on delivery, to any address in the country.",
  },
  {
    icon: "🤝",
    title: "Pick & Drop",
    text: "Person to person, from one door to another.",
  },
  {
    icon: "📦",
    title: "Packaging",
    text: "Safe packaging so your parcel arrives the way it was sent.",
  },
  {
    icon: "🏭",
    title: "Warehousing",
    text: "Keep your stock in our hubs and ship the moment an order arrives.",
  },
];

const credentials = [
  {
    img: "/images/gpo.png",
    title: "GPO Licensed",
    text: "A licensed courier service of the GPO.",
  },
  {
    img: "/images/csab.png",
    title: "CSAB Member",
    text: "Courier Services Association of Bangladesh.",
  },
  {
    img: "/images/ecab.png",
    title: "ECAB Member",
    text: "E-Commerce Association of Bangladesh.",
  },
];

const card =
  "rounded-xl bg-white shadow-[0_10px_30px_rgba(15,118,110,0.08)]";

export default function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-gradient-to-b from-[#effaf8] to-white py-16 sm:py-[70px]"
    >
      <div className="absolute right-[-8rem] top-[-7rem] size-80 rounded-full bg-teal-100/60 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-14">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand">
              About Us
            </span>
            <h1 className="mb-4 mt-2 text-3xl font-bold leading-tight tracking-tight text-slate-950 md:text-[38px]">
              Since 2016, to every doorstep in the country
            </h1>
            <p className="mb-4 text-sm leading-7 text-slate-600">
              Courier is a fast-growing delivery network built for online
              sellers. Daily pickup, cash on delivery and quick payout for a
              single shop and for big brands alike.
            </p>
            <p className="text-sm leading-7 text-slate-600">
              We cover all 64 districts, from upazila towns down to the union.
              One network, scanned at every step.
            </p>
          </div>
          <Image
            src="/svg/Package Delivery Service.svg"
            alt="About Courier"
            width={200}
            height={200}
            className="mx-auto h-auto w-[200px] max-w-full"
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 rounded-2xl bg-gradient-to-b from-blush to-white p-8 text-center sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong className="block text-3xl font-bold text-brand-dark">
                {stat.value}
              </strong>
              <span className="text-xs text-slate-600">{stat.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          <div className={`${card} border-l-4 border-brand p-7`}>
            <h2 className="mb-2 text-lg font-bold text-slate-950">
              Our mission
            </h2>
            <p className="text-sm leading-7 text-slate-600">
              To put a smile on your face with fast, secure and hassle-free
              deliveries.
            </p>
          </div>
          <div className={`${card} border-l-4 border-brand-dark p-7`}>
            <h2 className="mb-2 text-lg font-bold text-slate-950">
              Our vision
            </h2>
            <p className="text-sm leading-7 text-slate-600">
              To reimagine e-commerce logistics in Bangladesh through
              technology-driven solutions.
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
          <h2 className="mb-10 text-[26px] font-bold text-slate-950">
            What we do
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {whatWeDo.map((service) => (
              <div
                key={service.title}
                className={`${card} px-5 py-8 transition duration-200 hover:-translate-y-1`}
              >
                <div className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-blush text-xl">
                  {service.icon}
                </div>
                <h3 className="mb-2 text-base font-bold text-slate-950">
                  {service.title}
                </h3>
                <p className="text-xs leading-6 text-slate-600">
                  {service.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 grid items-center gap-12 md:grid-cols-2 md:gap-14">
          <Image
            src="/svg/Team work.svg"
            alt="How it started"
            width={600}
            height={400}
            className="h-auto w-full"
          />
          <div>
            <h2 className="mb-4 text-[26px] font-bold text-slate-950">
              How it started
            </h2>
            <p className="text-sm leading-7 text-slate-600">
              It began in Dhaka in 2016 with a handful of riders and one
              promise: arrive when we said we would. Today eight divisional
              hubs, a thousand delivery points and thousands of riders keep
              that same promise.
            </p>
          </div>
        </div>

        <div className="mt-20">
          <h2 className="mb-10 text-center text-[26px] font-bold text-slate-950">
            Licences &amp; memberships
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {credentials.map((credential) => (
              <div
                key={credential.title}
                className={`${card} flex items-center gap-4 p-5`}
              >
                <Image
                  src={credential.img}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 shrink-0 object-contain"
                />
                <div>
                  <h3 className="mb-1 text-sm font-bold text-slate-950">
                    {credential.title}
                  </h3>
                  <p className="text-xs leading-6 text-slate-600">
                    {credential.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
