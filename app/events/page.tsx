import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import { DayWiseEventsList } from "@/components/events/DayWiseEventsList";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Events | SpaceCon 2027",
  description:
    "Explore the day-wise lineup of competitions, hackathons, quizzes, and challenges at SpaceCon 2027 (29, 30 & 31 January).",
};

export default function EventsPage() {
  return (
    <>
      <Navbar />
      <main className="relative min-h-screen w-full overflow-x-hidden bg-[#0b0708] text-gossamer">
        {/* Fixed Ragnarok Background (portrait on mobile, landscape on desktop) */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          <Image
            src="/landing/backgrounds/ragnarok-portrait.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center md:hidden"
          />
          <Image
            src="/landing/backgrounds/layer-2-destruction.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="hidden object-cover object-center md:block"
          />
          {/* Subtle volcanic scrim for crisp text readability while scrolling */}
          <div className="absolute inset-0 bg-linear-to-b from-[#0b0708]/60 via-[#12090b]/48 to-[#0b0708]/78" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-10 lg:px-16 pt-32 pb-24 sm:pt-36 sm:pb-32">
          <header className="mb-12 sm:mb-14 text-center">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#DC5849]">
              29, 30 &amp; 31 January · NSUT
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[0.18em] uppercase text-gossamer drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              EVENTS
            </h1>
            <p className="mx-auto mt-4 max-w-xl font-sans text-xs sm:text-sm leading-relaxed text-summer-blush/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              Browse the day-wise schedule for SpaceCon 2027.
            </p>
          </header>

          <DayWiseEventsList />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
