import Image from "next/image";
import { Mail, Phone } from "lucide-react";
// Uncomment to revert back to glassy div: restore the GlassSurface import and JSX below.

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/spacecon_nsut/",
    icon: "/landing/logos/instagram.svg",
    color: "#d6a84e",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/spaceconnsut/",
    icon: "/landing/logos/linkedin.svg",
    color: "#d6a84e",
  },
  {
    label: "Unstop",
    href: "https://unstop.com/college-fests/spacecon-2026-netaji-subhas-university-of-technology-nsut-delhi-434035",
    icon: "/landing/logos/unstop.svg",
    color: "#d6a84e",
  },
];

const CORE_TEAM = [
  { name: "Mayank", role: "Convener", phone: "+91 88102 37229" },
  { name: "Himanshu", role: "Convener", phone: "+91 78271 02971" },
  { name: "Raghav", role: "Co-Convener", phone: "+91 88006 91802" },
  { name: "Aaysha", role: "Co-Convener", phone: "+91 70423 12046" },
  { name: "Aaryan", role: "General Secretary", phone: "+91 88606 16770" },
  { name: "Aujasvi", role: "General Secretary", phone: "+91 90156 91795" },
  { name: "Piyush", role: "General Secretary", phone: "+91 97170 66818" },
  {
    name: "Ayush",
    role: "External Affairs Secretary",
    phone: "+91 81024 12118",
  },
  {
    name: "Sneha",
    role: "Internal Affairs Secretary",
    phone: "+91 83750 74183",
  },
  { name: "Atharv", role: "Technical Head", phone: "+91 98915 58911" },
  { name: "Stuti", role: "PR and Content Head", phone: "+91 98111 44991" },
  { name: "Shreem", role: "PR and Content Head", phone: "+91 99588 06801" },
  { name: "Bhavya", role: "Sponsorship Head", phone: "+91 99109 33291" },
  {
    name: "Shubham",
    role: "Event Management Head",
    phone: "+91 81308 43191",
  },
  {
    name: "Sudhit",
    role: "Event Management Head",
    phone: "+91 97738 81904",
  },
  { name: "Tijil", role: "Logistics Head", phone: "+91 97991 71636" },
];

/**
 * Earth / Underground cavern section framed by gold/green crystals and stone ruins,
 * with SpaceCon social links and a scrollable core team directory.
 */
export function UndergroundSection({
  darkenBackground = false,
}: {
  darkenBackground?: boolean;
}) {
  return (
    <section
      id="contact"
      aria-labelledby="underground-heading"
      className="relative w-full min-h-svh sm:min-h-195 lg:min-h-225 overflow-hidden bg-[#0e0b07]"
    >
      {/* Base Underground Cavern Backdrop */}
      <Image
        src="/landing/backgrounds/layer-4-underground.webp"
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
      {darkenBackground && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/25"
        />
      )}

      {/* Left & Right Crystal and Rock Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute -left-8 bottom-0 z-2 w-50 md:w-67.5 aspect-square opacity-85"
      >
        <Image
          src="/landing/mythology/crystal-green.webp"
          alt=""
          fill
          sizes="270px"
          className="object-contain object-bottom"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute -right-8 bottom-0 z-2 w-55 md:w-72.5 aspect-square opacity-90"
      >
        <Image
          src="/landing/mythology/crystal-gold.webp"
          alt=""
          fill
          sizes="290px"
          className="object-contain object-bottom"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute left-[12%] bottom-[4%] z-2 w-37.5 aspect-square opacity-70"
      >
        <Image
          src="/landing/environment/crystal-cluster.webp"
          alt=""
          fill
          sizes="150px"
          className="object-contain object-bottom"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute right-[13%] top-[14%] z-2 w-47.5 aspect-square opacity-40"
      >
        <Image
          src="/landing/environment/broken-arch.webp"
          alt=""
          fill
          sizes="190px"
          className="object-contain"
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-svh sm:min-h-195 lg:min-h-225 max-w-5xl flex-col items-center justify-center px-4 py-20 sm:px-10 sm:py-28">
        <div className="mb-8 mt-12 text-center sm:mb-10">
         
          <h2
            id="underground-heading"
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[0.12em] uppercase text-[#f0e8d4] drop-shadow-[0_8px_28px_rgba(0,0,0,0.9)]"
          >
            Contact Us
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#f0e8d4]/70">
            Meet the team behind SpaceCon and reach out directly.
          </p>
        </div>

        <div className="w-full">
          {/*
          <GlassSurface
            width="100%"
            height="min(72svh, 680px)"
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
            className="min-h-[520px] w-full border border-[#d6a84e]/35 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:min-h-[420px]"
          >
            <div className="grid h-full min-h-[520px] w-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)] rounded-[18px] bg-linear-to-br from-[#1f170d]/76 via-[#14100a]/82 to-[#0e0b07]/86 sm:min-h-[420px] sm:grid-cols-[210px_minmax(0,1fr)] sm:grid-rows-1 lg:grid-cols-[240px_minmax(0,1fr)]">
              <aside className="flex min-h-0 flex-col border-b border-[#d6a84e]/20 bg-black/10 p-4 sm:border-b-0 sm:border-r sm:p-5 lg:p-6">
                <p className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#d6a84e] sm:text-[10px]">
                  SpaceCon
                </p>
                <h3 className="mt-2 font-display text-base font-medium leading-snug text-[#f0e8d4] sm:text-lg">
                  Stay connected
                </h3>
                <p className="mt-1 font-sans text-[13px] leading-relaxed text-[#f0e8d4]/65 sm:text-xs">
                  Follow the event for updates.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-7 sm:grid-cols-1 sm:gap-3">
                  {SOCIAL_LINKS.map(({ label, href, icon, color }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit SpaceCon on ${label} (opens in a new tab)`}
                      className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#d6a84e]/20 bg-white/[0.03] px-2 py-2.5 text-center text-[#f0e8d4]/85 transition-colors hover:border-[#d6a84e]/50 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#d6a84e] sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left"
                    >
                      <span
                        aria-hidden="true"
                        className="size-5 shrink-0 sm:size-4"
                        style={{
                          backgroundColor: color,
                          maskImage: `url("${icon}")`,
                          maskPosition: "center",
                          maskRepeat: "no-repeat",
                          maskSize: "contain",
                          WebkitMaskImage: `url("${icon}")`,
                          WebkitMaskPosition: "center",
                          WebkitMaskRepeat: "no-repeat",
                          WebkitMaskSize: "contain",
                        }}
                      />
                      <span className="truncate font-sans text-[11px] tracking-wide sm:text-xs">
                        {label}
                      </span>
                    </a>
                  ))}
                  <a
                    href="mailto:spacecon@nsut.ac.in"
                    className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#d6a84e]/20 bg-white/[0.03] px-2 py-2.5 text-center text-[#f0e8d4]/85 transition-colors hover:border-[#d6a84e]/50 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#d6a84e] sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left"
                  >
                    <Mail className="size-5 shrink-0 text-[#d6a84e] sm:size-4" aria-hidden="true" />
                    <span className="break-all font-sans text-[10px] tracking-wide sm:text-xs">
                      spacecon@nsut.ac.in
                    </span>
                  </a>
                </div>
              </aside>

              <div className="flex min-h-0 min-w-0 flex-col p-4 sm:p-5 lg:p-7">
                <div className="mb-4 flex shrink-0 items-center justify-between gap-2 border-b border-[#d6a84e]/20 pb-3 sm:mb-4 sm:pb-4">
                  <div>
                    <p className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#d6a84e] sm:text-[10px]">
                      People to reach
                    </p>
                    <h3 className="mt-1 font-display text-lg font-medium text-[#f0e8d4] sm:text-xl">
                      Core team
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#d6a84e]/25 bg-[#d6a84e]/10 px-3 py-1.5 font-sans text-[10px] tracking-wide text-[#f0e8d4]/85 sm:px-3 sm:text-[10px]">
                    {CORE_TEAM.length} members
                  </span>
                </div>

                <div
                  role="region"
                  aria-label="Core team contacts"
                  tabIndex={0}
                  data-lenis-prevent
                  className="core-team-scroll min-h-0 flex-1 space-y-3 overflow-y-scroll overscroll-contain pr-1 focus-visible:outline-2 focus-visible:outline-[#d6a84e] sm:space-y-2.5 sm:pr-3"
                >
                  {CORE_TEAM.map((member) => (
                    <div
                      key={`${member.name}-${member.phone}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-3 transition-colors hover:border-[#d6a84e]/30 hover:bg-[#d6a84e]/[0.06] sm:px-4 sm:py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-medium text-[#f0e8d4] sm:text-sm">
                          {member.name}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#f0e8d4]/65 sm:text-[11px]">
                          {member.role}
                        </p>
                      </div>
                      <a
                        href={`tel:${member.phone.replace(/\s/g, "")}`}
                        aria-label={`Call ${member.name} at ${member.phone}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#d6a84e]/30 bg-[#d6a84e]/[0.1] px-2.5 py-2 font-sans text-[11px] text-[#f0e8d4]/90 transition-colors hover:border-[#d6a84e]/60 hover:bg-[#d6a84e]/15 sm:gap-2 sm:px-3 sm:text-[11px]"
                      >
                        <Phone className="size-4 text-[#d6a84e] sm:size-3.5" aria-hidden="true" />
                        <span className="whitespace-nowrap">{member.phone}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassSurface>
          */}

          <div className="h-[min(78svh,760px)] min-h-[520px] w-full overflow-hidden rounded-[26px] border border-[#d6a84e]/35 bg-[#14100a]/80 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md sm:h-[min(72svh,680px)] sm:min-h-[420px]">
            <div className="grid h-full min-h-[520px] w-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)] rounded-[18px] bg-linear-to-br from-[#1f170d]/76 via-[#14100a]/82 to-[#0e0b07]/86 sm:min-h-[420px] sm:grid-cols-[210px_minmax(0,1fr)] sm:grid-rows-1 lg:grid-cols-[240px_minmax(0,1fr)]">
              <aside className="flex min-h-0 flex-col border-b border-[#d6a84e]/20 bg-black/10 p-4 sm:border-b-0 sm:border-r sm:p-5 lg:p-6">
                <p className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#d6a84e] sm:text-[10px]">
                  SpaceCon
                </p>
                <h3 className="mt-2 font-display text-base font-medium leading-snug text-[#f0e8d4] sm:text-lg">
                  Stay connected
                </h3>
                <p className="mt-1 font-sans text-[13px] leading-relaxed text-[#f0e8d4]/65 sm:text-xs">
                  Follow the event for updates.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-7 sm:grid-cols-1 sm:gap-3">
                  {SOCIAL_LINKS.map(({ label, href, icon, color }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit SpaceCon on ${label} (opens in a new tab)`}
                      className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#d6a84e]/20 bg-white/[0.03] px-2 py-2.5 text-center text-[#f0e8d4]/85 transition-colors hover:border-[#d6a84e]/50 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#d6a84e] sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left"
                    >
                      <span
                        aria-hidden="true"
                        className="size-5 shrink-0 sm:size-4"
                        style={{
                          backgroundColor: color,
                          maskImage: `url("${icon}")`,
                          maskPosition: "center",
                          maskRepeat: "no-repeat",
                          maskSize: "contain",
                          WebkitMaskImage: `url("${icon}")`,
                          WebkitMaskPosition: "center",
                          WebkitMaskRepeat: "no-repeat",
                          WebkitMaskSize: "contain",
                        }}
                      />
                      <span className="truncate font-sans text-[11px] tracking-wide sm:text-xs">
                        {label}
                      </span>
                    </a>
                  ))}
                  <a
                    href="mailto:spacecon@nsut.ac.in"
                    className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#d6a84e]/20 bg-white/[0.03] px-2 py-2.5 text-center text-[#f0e8d4]/85 transition-colors hover:border-[#d6a84e]/50 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#d6a84e] sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left"
                  >
                    <Mail className="size-5 shrink-0 text-[#d6a84e] sm:size-4" aria-hidden="true" />
                    <span className="break-all font-sans text-[10px] tracking-wide sm:text-xs">
                      spacecon@nsut.ac.in
                    </span>
                  </a>
                </div>
              </aside>

              <div className="flex min-h-0 min-w-0 flex-col p-4 sm:p-5 lg:p-7">
                <div className="mb-4 flex shrink-0 items-center justify-between gap-2 border-b border-[#d6a84e]/20 pb-3 sm:mb-4 sm:pb-4">
                  <div>
                    <p className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#d6a84e] sm:text-[10px]">
                      People to reach
                    </p>
                    <h3 className="mt-1 font-display text-lg font-medium text-[#f0e8d4] sm:text-xl">
                      Core team
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#d6a84e]/25 bg-[#d6a84e]/10 px-3 py-1.5 font-sans text-[10px] tracking-wide text-[#f0e8d4]/85 sm:px-3 sm:text-[10px]">
                    {CORE_TEAM.length} members
                  </span>
                </div>

                <div
                  role="region"
                  aria-label="Core team contacts"
                  tabIndex={0}
                  data-lenis-prevent
                  className="core-team-scroll min-h-0 flex-1 space-y-3 overflow-y-scroll overscroll-contain pr-1 focus-visible:outline-2 focus-visible:outline-[#d6a84e] sm:space-y-2.5 sm:pr-3"
                >
                  {CORE_TEAM.map((member) => (
                    <div
                      key={`${member.name}-${member.phone}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-3 transition-colors hover:border-[#d6a84e]/30 hover:bg-[#d6a84e]/[0.06] sm:px-4 sm:py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-medium text-[#f0e8d4] sm:text-sm">
                          {member.name}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#f0e8d4]/65 sm:text-[11px]">
                          {member.role}
                        </p>
                      </div>
                      <a
                        href={`tel:${member.phone.replace(/\s/g, "")}`}
                        aria-label={`Call ${member.name} at ${member.phone}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#d6a84e]/30 bg-[#d6a84e]/[0.1] px-2.5 py-2 font-sans text-[11px] text-[#f0e8d4]/90 transition-colors hover:border-[#d6a84e]/60 hover:bg-[#d6a84e]/15 sm:gap-2 sm:px-3 sm:text-[11px]"
                      >
                        <Phone className="size-4 text-[#d6a84e] sm:size-3.5" aria-hidden="true" />
                        <span className="whitespace-nowrap">{member.phone}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
