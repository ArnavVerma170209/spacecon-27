"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/contact-us", label: "Contact Us" },
];

const mobileLinks = [...links, { href: "/", label: "Register" }];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 z-[9999] flex w-full justify-center px-4 sm:px-0">
      <div className="relative isolate mt-4 flex h-18 w-full max-w-5xl items-center justify-between rounded-md px-4 text-foreground">
        <div
          className="pointer-events-none absolute inset-0 z-0 rounded-md bg-black/10 backdrop-blur-lg"
          aria-hidden="true"
        />
        <Link
          href="/"
          className={`relative z-70 transition-opacity ${isMenuOpen ? "opacity-0 md:opacity-100" : ""}`}
          aria-label="SpaceCon home"
        >
          <Image src="/logo-color.svg" height={40} width={40} alt="SpaceCon" />
        </Link>

        <nav
          className="relative z-10 hidden   gap-x-6 font-cinzel text-md font-light md:flex"
          aria-label="Main navigation"
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-foreground/80 hover:text-foreground transition duration-200"
            >
              {label}
            </Link>
          ))}
        </nav>

        <button className="hidden md:inline-flex z-70 group items-center gap-1.5 rounded-3xl border-[1.5px] border-white/80  px-5 py-1.5 font-cinzel text-sm font-medium  transition duration-200 hover:bg-white hover:text-secondary">
          Register
          {/* <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" /> */}
        </button>

        <button
          type="button"
          className={`relative z-70 rounded-full p-2 transition-colors md:hidden ${isMenuOpen ? "text-secondary" : "text-foreground"}`}
          aria-label={
            isMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X size={28} className="text-secondary" />
          ) : (
            <Menu size={28} />
          )}
        </button>

        <div
          className="pointer-events-none fixed -right-8 -top-8 z-60 size-8 rounded-full bg-primary transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none md:hidden"
          style={{
            transform: `scale(${isMenuOpen ? 100 : 0})`,
            opacity: isMenuOpen ? 1 : 0,
          }}
          aria-hidden="true"
        />
        <nav
          id="mobile-navigation"
          className={`fixed inset-0 z-65 flex w-screen flex-col items-center justify-center gap-5 text-center font-cinzel font-medium text-secondary md:hidden ${
            isMenuOpen ? "visible" : "invisible"
          }`}
          aria-label="Mobile navigation"
          aria-hidden={!isMenuOpen}
        >
          {mobileLinks.map(({ href, label }, index) => (
            <Link
              key={label}
              href={href}
              tabIndex={isMenuOpen ? 0 : -1}
              onClick={() => setIsMenuOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 text-[clamp(2.75rem,12vw,5rem)] leading-tight transition-[opacity,transform] duration-500 motion-reduce:transition-none"
              style={{
                opacity: isMenuOpen ? 1 : 0,
                transform: isMenuOpen ? "translateY(0)" : "translateY(1rem)",
                transitionDelay: isMenuOpen ? `${180 + index * 70}ms` : "0ms",
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
