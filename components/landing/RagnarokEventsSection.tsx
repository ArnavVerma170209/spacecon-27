"use client";

import { useState } from "react";
import Image from "next/image";
import { FIXED_EVENTS } from "@/lib/admin/events";

/**
 * Ragnarok / Fire Destruction "Events" section.
 * Uses layer-2-destruction.png, smoke, sparks, and floating stone tablets
 * paired with interactive obsidian-ember event cards.
 */
export function RagnarokEventsSection() {
  const [showAll, setShowAll] = useState(false);
  const visibleEvents = showAll ? FIXED_EVENTS : FIXED_EVENTS.slice(0, 6);

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative w-full min-h-[100svh] sm:min-h-[780px] lg:min-h-[920px] overflow-hidden bg-[#0b0d12]"
    >
      {/* Base Destruction / Ragnarok Backdrop */}
      <Image
        src="/landing/backgrounds/layer-2-destruction.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center select-none pointer-events-none"
      />

      {/* Atmospheric Smoke & Ember Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute -left-16 top-10 z-[2] w-[260px] md:w-[340px] h-[480px] opacity-65"
      >
        <Image
          src="/landing/effects/smoke-dark-1.png"
          alt=""
          fill
          sizes="340px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute -right-12 top-16 z-[2] w-[280px] lg:w-[360px] h-[500px] opacity-60"
      >
        <Image
          src="/landing/effects/smoke-dark-2.png"
          alt=""
          fill
          sizes="360px"
          className="object-contain"
        />
      </div>

      {/* Floating Rune Tablets & Sparks */}
      <div
        aria-hidden="true"
        className="animate-wind-drift pointer-events-none select-none hidden lg:block absolute left-[4%] top-[24%] z-[3] w-[110px] h-[145px] opacity-85"
      >
        <Image
          src="/landing/debris/tablet-1.png"
          alt=""
          fill
          sizes="110px"
          className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="animate-wind-drift-reverse pointer-events-none select-none hidden lg:block absolute right-[4%] bottom-[20%] z-[3] w-[135px] h-[130px] opacity-85"
      >
        <Image
          src="/landing/debris/tablet-2.png"
          alt=""
          fill
          sizes="135px"
          className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-[12%] top-[14%] z-[3] w-[220px] h-[220px] opacity-55 mix-blend-screen"
      >
        <Image
          src="/landing/effects/sparks.png"
          alt=""
          fill
          sizes="220px"
          className="object-contain"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 sm:px-10 lg:px-16 pt-24 pb-24 sm:pt-32 sm:pb-32 md:pt-40 md:pb-40">
        <h2
          id="events-heading"
          className="font-display text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#F7EBE3] text-center drop-shadow-[0_8px_28px_rgba(0,0,0,0.9)]"
        >
          EVENTS
        </h2>

        <p className="mt-3 sm:mt-4 max-w-xl text-center font-sans text-[11px] sm:text-xs tracking-[0.12em] uppercase text-[#EADED5]/80">
          Forge your legacy across SpaceCon 2027&apos;s flagship competitions
        </p>

        {/* Staggered Obsidian & Ember Event Cards */}
        <div className="mt-10 sm:mt-12 grid w-full grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEvents.map((event, idx) => (
            <article
              key={event.id}
              className={`group relative overflow-hidden rounded-2xl border border-[#CD4A52]/35 bg-[#12090b]/75 p-5 sm:p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#DC5849]/80 hover:bg-[#1a0c0f]/85 hover:shadow-[0_16px_40px_rgba(200,61,60,0.28)] ${
                idx % 3 === 1 ? "lg:translate-y-4" : ""
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#DC5849]/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
              />

              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-[11px] tracking-[0.2em] uppercase text-[#DC5849]">
                  {String(event.id).padStart(2, "0")}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#CD4A52] shadow-[0_0_10px_#DC5849]" />
              </div>

              <h3 className="mt-3 font-display text-base sm:text-[17px] font-medium tracking-[0.06em] text-[#F7EBE3] leading-snug">
                {event.name}
              </h3>

              <p className="mt-3 font-sans text-[11px] tracking-[0.08em] uppercase text-[#EADED5]/60">
                SpaceCon 2027 · Nakshatra NSUT
              </p>
            </article>
          ))}
        </div>

        {/* Toggle Full 16-Event Lineup */}
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-10 sm:mt-14 cursor-pointer rounded-full border border-[#DC5849]/60 bg-[#1a0c0f]/75 px-7 py-2.5 sm:px-8 sm:py-3 font-display text-xs tracking-[0.2em] uppercase text-[#F7EBE3] backdrop-blur-sm transition-all hover:border-[#DC5849] hover:bg-[#953F4A]/50 shadow-[0_0_28px_rgba(205,74,82,0.25)]"
        >
          {showAll
            ? "SHOW FEATURED EVENTS"
            : `VIEW ALL ${FIXED_EVENTS.length} EVENTS`}
        </button>
      </div>

      {/* Bottom Atmospheric Fade into Oceanic Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 z-[4] bg-gradient-to-b from-transparent via-[#110d14]/70 to-[#0b0d12]"
      />
    </section>
  );
}
