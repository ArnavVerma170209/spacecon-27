import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { DayWiseEventsList } from "@/components/events/DayWiseEventsList";

export const metadata: Metadata = {
  title: "Events | SpaceCon 2027",
  description:
    "Explore the day-wise lineup of competitions, hackathons, quizzes, and challenges at SpaceCon 2027 (29, 30 & 31 January).",
};

export default function EventsPage() {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-page-background text-gossamer">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(220,88,73,0.16)_0%,rgba(55,67,95,0.12)_38%,rgba(11,13,18,0.96)_78%)]"
      />

      <Navbar />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-10 lg:px-16 pt-32 pb-24 sm:pt-36 sm:pb-32">
        <header className="mb-12 sm:mb-14 text-center">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#DC5849]">
            29, 30 &amp; 31 January · NSUT
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[0.18em] uppercase text-gossamer">
            EVENTS
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-sans text-xs sm:text-sm leading-relaxed text-summer-blush/80">
            Browse the day-wise schedule for SpaceCon 2027. Day assignments can
            be updated directly inside <code>lib/admin/events.ts</code>.
          </p>
        </header>

        <DayWiseEventsList />
      </div>
    </main>
  );
}
