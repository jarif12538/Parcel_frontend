import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer sm:footer-horizontal bg-teal-900 p-10 text-white">
  <aside>
    <Image
                src="/svg/parcelflow-icon.svg"
                alt=""
                width={120}
                height={27}
                priority
              />
    <p>
      Parcel Flow Industries Ltd.
      <br />
      Providing reliable services since 2016
    </p>
  </aside>
  <nav>
    <h6 className="footer-title text-white">Services</h6>
    <span>Branding</span>
    <span>Design</span>
    <span>Marketing</span>
    <span>Advertisement</span>
  </nav>
  <nav>
    <h6 className="footer-title text-white">Company</h6>
    <Link href="/About" className="link link-hover hover:text-amber-300">About us</Link>
    <Link href="/Contact" className="link link-hover hover:text-amber-300">Contact</Link>
    <span>Jobs</span>
    <span>Press kit</span>
  </nav>
  <nav>
    <h6 className="footer-title text-white">Legal</h6>
    <span>Terms of use</span>
    <span>Privacy policy</span>
    <span>Cookie policy</span>
  </nav>
</footer>
  );
}