"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { EVENT_DAYS, FIXED_EVENTS } from "@/lib/admin/events";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay, EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-coverflow";

/**
 * Ragnarok / Fire Destruction "Events" section.
 * Uses layer-2-destruction.png, smoke, sparks, and floating stone tablets
 * paired with a coverflow carousel backed by FIXED_EVENTS.
 */
export function RagnarokEventsSection() {
  // Coverflow treatment adapted from Skiper UI Skiper 49 by Gurvinder Singh
  // (https://gxuri.me), with attribution retained per its usage terms.
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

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
        <div className="text-center">
          <p className="mb-3 font-sans text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#F08A78]">
            SpaceCon 2027 <span className="px-2 text-gossamer/35">/</span>{" "}
            Event lineup
          </p>
          <h2
            id="events-heading"
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[0.14em] uppercase text-gossamer drop-shadow-[0_8px_28px_rgba(0,0,0,0.9)]"
          >
            Events
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-sans text-xs sm:text-sm leading-relaxed text-summer-blush/75">
            Find your arena among {FIXED_EVENTS.length} challenges across three
            days.
          </p>
        </div>

        {/* Responsive Events Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4 }}
          className="mt-8 w-full max-w-6xl sm:mt-12"
        >
          <div
            className="spacecon-events-swiper"
            onFocusCapture={() => swiperRef.current?.autoplay.stop()}
            onBlurCapture={() => {
              if (!prefersReducedMotion) swiperRef.current?.autoplay.start();
            }}
          >
            <Swiper
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
              modules={[Autoplay, EffectCoverflow]}
              effect="coverflow"
              centeredSlides
              slidesPerView="auto"
              loop
              grabCursor
              autoplay={
                prefersReducedMotion
                  ? false
                  : {
                      delay: 3500,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }
              }
              coverflowEffect={{
                rotate: 18,
                stretch: 0,
                depth: 150,
                modifier: 1,
                slideShadows: false,
              }}
              className="bg-transparent !overflow-visible"
              aria-label="SpaceCon 2027 Events Carousel"
            >
              {FIXED_EVENTS.map((event) => {
                const format = event.name.match(/\(([^()]*)\)$/)?.[1];
                const title = event.name.replace(/\s*\([^()]*\)$/, "");

                return (
                  <SwiperSlide
                    key={event.id}
                    role="group"
                    aria-label={`Event ${event.id} of ${FIXED_EVENTS.length}`}
                    className="!h-[320px] !w-[min(82vw,350px)] sm:!h-[350px]"
                  >
                    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/20 bg-[linear-gradient(145deg,rgba(43,20,24,0.96),rgba(17,15,20,0.94)_70%)] p-6 text-left shadow-[0_18px_48px_rgba(0,0,0,0.4)] backdrop-blur-md transition duration-300 sm:p-7">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-[#F08A78]/80 to-transparent"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-3 -top-8 font-display text-[130px] font-semibold leading-none text-white/[0.04]"
                      >
                        {String(event.id).padStart(2, "0")}
                      </div>

                      <div className="relative">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-sans text-[10px] font-medium tracking-[0.2em] uppercase text-[#F08A78]">
                            Event {String(event.id).padStart(2, "0")}
                          </span>
                          <span className="rounded-full border border-white/20 bg-white/[0.07] px-3 py-1 font-sans text-[10px] tracking-[0.12em] uppercase text-gossamer/90">
                            {EVENT_DAYS[event.day].label}
                          </span>
                        </div>

                        <h3 className="mt-10 max-w-[18ch] font-display text-xl font-medium leading-snug tracking-wide text-gossamer sm:text-2xl">
                          {title}
                        </h3>
                        {format && (
                          <p className="mt-2 font-sans text-xs tracking-wide text-summer-blush/70">
                            {format}
                          </p>
                        )}
                      </div>

                      <div className="relative mt-8 border-t border-white/15 pt-4">
                        <p className="font-sans text-[10px] tracking-[0.16em] uppercase text-summer-blush/65">
                          {EVENT_DAYS[event.day].date}
                        </p>
                      </div>
                    </article>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>

          <div className="mx-auto mt-3 flex w-full max-w-3xl justify-between items-center gap-2 sm:mt-4 sm:gap-4">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous event"
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#F08A78]/65 bg-[#5C2024]/80 text-gossamer shadow-[0_0_20px_rgba(240,138,120,0.16)] transition hover:scale-105 hover:border-[#FFC0A9] hover:bg-[#953F4A] hover:shadow-[0_0_26px_rgba(240,138,120,0.3)] active:scale-95 sm:size-11"
            >
              <ChevronLeft className="size-5 sm:size-6" aria-hidden="true" />
            </button>

            <div
              role="group"
              aria-label="Choose an event"
              className="flex min-w-0 gap-1 items-center"
            >
              {FIXED_EVENTS.map((event, index) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => swiperRef.current?.slideToLoop(index)}
                  aria-label={`Go to event ${event.id}: ${event.name}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className="group flex h-6 min-w-0 flex-1 cursor-pointer items-center justify-center"
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full transition-all duration-300 sm:size-2.5 ${
                      index === activeIndex
                        ? "scale-125 bg-[#F08A78] shadow-[0_0_10px_rgba(240,138,120,0.65)]"
                        : "bg-gossamer/35 group-hover:scale-125 group-hover:bg-[#F08A78]/80"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next event"
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#F08A78]/65 bg-[#5C2024]/80 text-gossamer shadow-[0_0_20px_rgba(240,138,120,0.16)] transition hover:scale-105 hover:border-[#FFC0A9] hover:bg-[#953F4A] hover:shadow-[0_0_26px_rgba(240,138,120,0.3)] active:scale-95 sm:size-11"
            >
              <ChevronRight className="size-5 sm:size-6" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        {/* Link to Day-wise Events Page */}
        {/* <Link
          href="/events"
          className="group mt-8 inline-flex items-center gap-2 rounded-full border border-[#F08A78]/45 bg-[#1a0c0f]/65 px-7 py-3 font-display text-[11px] tracking-[0.18em] uppercase text-gossamer backdrop-blur-sm transition hover:border-[#F08A78]/80 hover:bg-[#953F4A]/45 sm:mt-10"
        >
          More Events
          <ArrowUpRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link> */}
      </div>

      {/* Bottom Atmospheric Fade into Oceanic Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 z-4 bg-linear-to-b from-transparent via-[#110d14]/70 to-[#0b0d12]"
      />
    </section>
  );
}
