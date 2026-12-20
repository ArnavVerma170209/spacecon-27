import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import GlassSurface from "@/components/ui/GlassSurface";

const FOOTER_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about-us" },
  { label: "Events", href: "/events" },
  { label: "Admin", href: "/admin" },
];

/**
 * Earth / Underground cavern section serving as the Contact & Footer anchor.
 * Uses layer-4-underground.png framed by gold/green crystals and stone ruins
 * paired with a warm dark-amber GlassSurface contact card.
 */
export function UndergroundSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative w-full min-h-svh sm:min-h-195 lg:min-h-225 overflow-hidden bg-[#0e0b07]"
    >
      {/* Base Underground Cavern Backdrop */}
      <Image
        src="/landing/backgrounds/layer-4-underground.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center select-none pointer-events-none"
      />

      {/* Warm cavern shadow vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(218,165,64,0.12)_0%,rgba(16,12,8,0.48)_62%,rgba(10,8,5,0.88)_100%)]"
      />

      {/* Left & Right Crystal and Rock Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute -left-8 bottom-0 z-[2] w-[200px] md:w-[270px] aspect-[1/1] opacity-85"
      >
        <Image
          src="/landing/mythology/crystal-green.png"
          alt=""
          fill
          sizes="270px"
          className="object-contain object-bottom"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute -right-8 bottom-0 z-[2] w-[220px] md:w-[290px] aspect-[1/1] opacity-90"
      >
        <Image
          src="/landing/mythology/crystal-gold.png"
          alt=""
          fill
          sizes="290px"
          className="object-contain object-bottom"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute left-[12%] bottom-[4%] z-[2] w-[150px] aspect-[1/1] opacity-70"
      >
        <Image
          src="/landing/environment/crystal-cluster.png"
          alt=""
          fill
          sizes="150px"
          className="object-contain object-bottom"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute right-[13%] top-[14%] z-[2] w-[190px] aspect-[1/1] opacity-40"
      >
        <Image
          src="/landing/environment/broken-arch.png"
          alt=""
          fill
          sizes="190px"
          className="object-contain"
        />
      </div>

      {/* Main Content & Footer */}
      <div className="relative z-10 mx-auto flex min-h-svh sm:min-h-195 lg:min-h-225 max-w-5xl flex-col items-center justify-center px-4 sm:px-10 pt-[24%] pb-16 sm:pt-48 sm:pb-20 lg:pt-[24%] lg:pb-24">
        <p className="font-sans text-[10.5px] sm:text-[11px] tracking-[0.22em] uppercase text-[#e6b95c]">
          Reach the Core
        </p>
        <h2
          id="contact-heading"
          className="mt-3 font-display text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-[0.16em] sm:tracking-[0.22em] uppercase text-gossamer text-center drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
        >
          CONTACT US
        </h2>

        <div className="mt-8 sm:mt-12 w-full max-w-3xl">
          <GlassSurface
            width="100%"
            height="auto"
            borderRadius={26}
            borderWidth={0.07}
            brightness={48}
            opacity={0.92}
            blur={12}
            displace={0.6}
            backgroundOpacity={0}
            saturation={1.2}
            distortionScale={-160}
            redOffset={0}
            greenOffset={8}
            blueOffset={16}
            className="w-full border border-[#d6a84e]/35 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <div className="flex w-full flex-col gap-6 sm:gap-7 rounded-[18px] bg-linear-to-br from-[#1f170d]/76 via-[#14100a]/82 to-[#0e0b07]/86 p-5 sm:p-10 text-center">
              <div className="space-y-3">
                <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[0.12em] uppercase text-gossamer">
                  Nakshatra - NSUT
                </h3>
                <p className="mx-auto max-w-lg font-sans text-xs sm:text-sm leading-relaxed text-summer-blush/80">
                  The Astronomy and Mathematics Society of Netaji Subhas
                  University of Technology. SpaceCon 2027 - 3rd Edition.
                </p>
              </div>

              <div className="flex flex-col items-center justify-center gap-3 text-xs text-gossamer/90 sm:flex-row sm:gap-8">
                <div className="flex items-center gap-2">
                  <MapPin
                    className="size-4 shrink-0 text-[#e6b95c]"
                    aria-hidden="true"
                  />
                  <span className="font-sans">
                    Netaji Subhas University of Technology (NSUT), New Delhi
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays
                    className="size-4 shrink-0 text-[#e6b95c]"
                    aria-hidden="true"
                  />
                  <span className="font-sans">29, 30 &amp; 31 January 2027</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-white/15 pt-6">
                {FOOTER_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="font-display text-xs tracking-[0.18em] uppercase text-summer-blush/80 transition-colors hover:text-[#e6b95c]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </GlassSurface>
        </div>

        <footer className="mt-12 text-center font-sans text-[11px] tracking-[0.14em] uppercase text-summer-blush/55">
          SpaceCon 2027 · Hosted by Nakshatra NSUT
        </footer>
      </div>
    </section>
  );
}
