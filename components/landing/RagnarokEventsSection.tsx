"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { FIXED_EVENTS } from "@/lib/admin/events";

/**
 * Ragnarok / Fire Destruction "Events" section.
 * Uses layer-2-destruction.png, smoke, sparks, and floating stone tablets
 * paired with a responsive snap-scroll carousel backed by FIXED_EVENTS.
 */
export function RagnarokEventsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);

    const firstCard = el.querySelector<HTMLElement>("[data-event-card]");
    if (!firstCard) return;
    const step = firstCard.offsetWidth + 20;
    const idx = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.min(Math.max(idx, 0), FIXED_EVENTS.length - 1));
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= maxScroll - 4) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const firstCard = el.querySelector<HTMLElement>("[data-event-card]");
        const step = firstCard
          ? firstCard.offsetWidth + 20
          : el.clientWidth * 0.85;
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3500);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-event-card]");
    const step = firstCard ? firstCard.offsetWidth + 20 : el.clientWidth * 0.85;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-event-card]");
    const step = firstCard ? firstCard.offsetWidth + 20 : el.clientWidth * 0.85;
    el.scrollTo({ left: index * step, behavior: "smooth" });
  };

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative w-full min-h-svh sm:min-h-195 lg:min-h-225 overflow-hidden bg-[#0b0d12]"
    >
      {/* Base Destruction / Ragnarok Backdrop */}
      <Image
        src="/landing/backgrounds/layer-2-destruction.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center select-none pointer-events-none"
      />

      {/* Atmospheric Smoke & Ember Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute -left-16 top-10 z-2 w-65 md:w-85 h-120 opacity-65"
      >
        <Image
          src="/landing/effects/smoke-dark-1.webp"
          alt=""
          fill
          sizes="340px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute -right-12 top-16 z-2 w-70 lg:w-90 h-125 opacity-60"
      >
        <Image
          src="/landing/effects/smoke-dark-2.webp"
          alt=""
          fill
          sizes="360px"
          className="object-contain"
        />
      </div>

      {/* Floating Rune Tablets & Sparks */}
      <div
        aria-hidden="true"
        className="animate-wind-drift pointer-events-none select-none hidden lg:block absolute left-[4%] top-[24%] z-3 w-27.5 h-36.25 opacity-85"
      >
        <Image
          src="/landing/debris/tablet-1.webp"
          alt=""
          fill
          sizes="110px"
          className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="animate-wind-drift-reverse pointer-events-none select-none hidden lg:block absolute right-[4%] bottom-[20%] z-3 w-33.75 h-32.5 opacity-85"
      >
        <Image
          src="/landing/debris/tablet-2.webp"
          alt=""
          fill
          sizes="135px"
          className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-[12%] top-[14%] z-3 w-55 h-55 opacity-55 mix-blend-screen"
      >
        <Image
          src="/landing/effects/sparks.webp"
          alt=""
          fill
          sizes="220px"
          className="object-contain"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex min-h-svh sm:min-h-195 lg:min-h-225 max-w-6xl flex-col items-center justify-center px-4 sm:px-10 lg:px-16 pt-24 pb-24 sm:pt-32 sm:pb-32">
        <h2
          id="events-heading"
          className="font-display text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase text-gossamer text-center drop-shadow-[0_8px_28px_rgba(0,0,0,0.9)]"
        >
          EVENTS
        </h2>

        <p className="mt-3 sm:mt-4 max-w-xl text-center font-sans text-[11px] sm:text-xs tracking-[0.12em] uppercase text-summer-blush/80">
          Forge your legacy across SpaceCon 2027&apos;s {FIXED_EVENTS.length}{" "}
          flagship competitions
        </p>

        {/* Responsive Events Carousel */}
        <div
          className="relative mt-10 sm:mt-14 w-full"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          {/* Carousel Track */}
          <div
            ref={trackRef}
            onScroll={updateScrollState}
            role="region"
            aria-label="SpaceCon 2027 Events Carousel"
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scroll-smooth scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {FIXED_EVENTS.map((event) => (
              <div
                key={event.id}
                data-event-card
                className="w-[86%] shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-13.333px)]"
              >
                <article className="group relative flex h-full min-h-52.5 sm:min-h-58.75 w-full flex-col justify-between overflow-hidden rounded-[20px] border border-[#CD4A52]/40 bg-linear-to-br from-[#2d0c10]/74 via-[#1a080a]/80 to-[#120709]/84 p-5 sm:p-6 text-left backdrop-blur-md shadow-[0_16px_40px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,215,210,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[#DC5849]/75 hover:shadow-[0_20px_48px_rgba(149,28,36,0.38),inset_0_1px_0_rgba(255,215,210,0.22)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#DC5849]/70 to-transparent opacity-65 transition-opacity group-hover:opacity-100"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-xs tracking-[0.22em] uppercase text-[#DC5849]">
                        {String(event.id).padStart(2, "0")}
                      </span>
                      <span className="rounded-full border border-[#DC5849]/40 bg-[#DC5849]/15 px-2.5 py-0.5 font-sans text-[10px] tracking-[0.12em] uppercase text-summer-blush/90">
                        Day {event.day}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-lg sm:text-[19px] font-medium tracking-wider text-gossamer leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                      {event.name}
                    </h3>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-3">
                    <p className="font-sans text-[10.5px] tracking-widest uppercase text-summer-blush/75">
                      SpaceCon 2027 · Nakshatra
                    </p>
                  </div>
                </article>
              </div>
            ))}
          </div>

          {/* Carousel Controls: Prev / Counter & Progress Dots / Next */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Previous event"
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-full border border-[#DC5849]/55 bg-[#1a0c0f]/80 text-gossamer backdrop-blur-sm transition-all hover:border-[#DC5849] hover:bg-[#953F4A]/50 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>

            <div className="flex flex-1 flex-col items-center gap-2.5">
              <span className="font-display text-[11px] tracking-[0.22em] uppercase text-summer-blush/80">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(FIXED_EVENTS.length).padStart(2, "0")}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {FIXED_EVENTS.map((event, idx) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`Go to event ${event.id}: ${event.name}`}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? "w-6 bg-[#DC5849] shadow-[0_0_8px_#DC5849]"
                        : "w-2 bg-gossamer/40 hover:bg-gossamer/75"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Next event"
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-full border border-[#DC5849]/55 bg-[#1a0c0f]/80 text-gossamer backdrop-blur-sm transition-all hover:border-[#DC5849] hover:bg-[#953F4A]/50 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Link to Day-wise Events Page */}
        <Link
          href="/events"
          className="mt-10 group inline-flex items-center gap-2 rounded-full border border-[#DC5849]/65 bg-[#1a0c0f]/75 px-8 py-3 font-display text-xs tracking-[0.2em] uppercase text-gossamer backdrop-blur-sm transition-all hover:border-[#DC5849] hover:bg-[#953F4A]/55 shadow-[0_0_28px_rgba(205,74,82,0.28)]"
        >
          More Events
          <ArrowUpRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Bottom Atmospheric Fade into Oceanic Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 z-4 bg-linear-to-b from-transparent via-[#110d14]/70 to-[#0b0d12]"
      />
    </section>
  );
}
