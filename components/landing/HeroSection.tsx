import Image from "next/image";
import Link from "next/link";

const NAV_LINKS = [
  { label: "HOME", href: "#home" },
  { label: "EVENTS", href: "#events" },
  { label: "ABOUT US", href: "#about-us" },
  { label: "CONTACT US", href: "#contact" },
];

/**
 * Cosmic Hero section matching the reference mockup:
 * - Top navbar (logo mark, centered links, REGISTER pill)
 * - Dark textured moon on the left-center behind SPACECON and intro text
 * - Crisp white SPACECON display wordmark
 * - Astronaut overlapping the E/C with tether reaching toward REGISTER
 */
export function HeroSection() {
  return (
    <section
      id="home"
      aria-label="SpaceCon 2027 Hero"
      className="relative w-full min-h-[760px] md:min-h-[860px] lg:min-h-[920px] overflow-hidden bg-[#040507] flex flex-col justify-between"
    >
      {/* Subtle organic star specks (non-uniform) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 17% 23%, #ffffff, transparent), radial-gradient(1.5px 1.5px at 42% 14%, #dbe7f2, transparent), radial-gradient(1px 1px at 68% 31%, #ffffff, transparent), radial-gradient(1.5px 1.5px at 84% 19%, #c6d7e1, transparent), radial-gradient(1px 1px at 29% 58%, #ffffff, transparent), radial-gradient(1px 1px at 76% 64%, #ffffff, transparent)",
          backgroundSize: "340px 260px",
        }}
      />

      {/* Large dark moon/planet on the left-center behind SPACECON & intro copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[12%] sm:-left-[6%] top-[22%] sm:top-[20%] h-[420px] w-[420px] sm:h-[580px] sm:w-[580px] lg:h-[700px] lg:w-[700px] rounded-full bg-[radial-gradient(circle_at_35%_22%,rgba(198,215,225,0.22)_0%,rgba(65,75,92,0.18)_24%,rgba(18,21,28,0.92)_58%,rgba(4,5,7,0.98)_82%)] shadow-[inset_0_2px_40px_rgba(255,255,255,0.08)]"
      />

      {/* Top Navigation Bar */}
      <header className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16 pt-6 sm:pt-8">
        <Link
          href="#home"
          aria-label="SpaceCon 2027 Home"
          className="relative flex items-center gap-3 shrink-0"
        >
          <Image
            src="/landing/branding/logo-mark-small.png"
            alt="SpaceCon Logo"
            width={42}
            height={42}
            priority
            className="h-9 w-9 sm:h-11 sm:w-11 object-contain drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
          />
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 lg:gap-12"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-display text-xs lg:text-[13px] tracking-[0.22em] uppercase text-[#EADED5]/90 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="#events"
          className="rounded-full border border-white/60 bg-black/40 px-5 py-2 sm:px-7 sm:py-2.5 font-display text-[11px] sm:text-xs tracking-[0.22em] uppercase text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white/15 shadow-[0_0_24px_rgba(175,201,222,0.18)]"
        >
          REGISTER
        </Link>
      </header>

      {/* Center Stage: Crisp White SPACECON Wordmark + Center-Right Astronaut + Left Intro Copy */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16 pt-10 pb-36 sm:pt-14 sm:pb-44 lg:pt-16 lg:pb-52">
        <div className="relative">
          {/* Oversized Crisp White Display Wordmark */}
          <h1 className="font-display font-semibold uppercase tracking-[0.04em] leading-[0.95] text-[clamp(2.9rem,11.2vw,9.25rem)] text-white select-none drop-shadow-[0_10px_32px_rgba(0,0,0,0.85)]">
            SPACECON
          </h1>

          {/* Floating Astronaut overlapping E / C with tether reaching toward REGISTER */}
          <div className="animate-wind-drift pointer-events-none select-none relative mx-auto -mt-4 w-[250px] sm:w-[330px] md:absolute md:-top-14 md:left-[42%] lg:left-[43%] md:mt-0 md:w-[370px] lg:w-[430px] z-20">
            <Image
              src="/landing/astronaut/astronaut.png"
              alt="Floating astronaut in space"
              width={910}
              height={1053}
              priority
              sizes="(max-width: 768px) 330px, 430px"
              className="h-auto w-full object-contain drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)]"
            />
          </div>

          {/* Left-aligned Intro Copy sitting over the dark moon */}
          <div className="relative z-10 mt-6 md:mt-8 max-w-sm lg:max-w-[400px] space-y-4">
            <p className="font-sans text-[10.5px] sm:text-[11.5px] leading-[1.85] tracking-[0.07em] uppercase text-[#C6D7E1]/85">
              NSUT&apos;s annual Space Science &amp; Technology Conclave, hosted
              by Nakshatra - The Astronomy and Mathematics Society.
            </p>
            <p className="font-sans text-[10.5px] sm:text-[11.5px] leading-[1.85] tracking-[0.07em] uppercase text-[#94B2D8]/80">
              Journey across cosmic realms of wind, fire, ocean, and earth.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
