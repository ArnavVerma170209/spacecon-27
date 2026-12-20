"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import {
  EVENT_DAYS,
  FIXED_EVENTS,
  type EventDay,
  getEventsByDay,
} from "@/lib/admin/events";

const DAY_KEYS: EventDay[] = [1, 2, 3];

export function DayWiseEventsList() {
  const [selectedDay, setSelectedDay] = useState<EventDay | "all">("all");

  const visibleDays = selectedDay === "all" ? DAY_KEYS : [selectedDay];

  return (
    <div className="w-full">
      {/* Day Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter events by day"
        className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedDay === "all"}
          onClick={() => setSelectedDay("all")}
          className={`cursor-pointer rounded-full border px-5 py-2 font-display text-xs tracking-[0.18em] uppercase transition-all ${
            selectedDay === "all"
              ? "border-[#DC5849] bg-[#DC5849]/20 text-gossamer shadow-[0_0_20px_rgba(220,88,73,0.28)]"
              : "border-white/20 bg-white/5 text-summer-blush/80 hover:border-white/45 hover:text-gossamer"
          }`}
        >
          All Days ({FIXED_EVENTS.length})
        </button>

        {DAY_KEYS.map((day) => {
          const info = EVENT_DAYS[day];
          const count = getEventsByDay(day).length;
          const active = selectedDay === day;

          return (
            <button
              key={day}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDay(day)}
              className={`cursor-pointer rounded-full border px-5 py-2 font-display text-xs tracking-[0.18em] uppercase transition-all ${
                active
                  ? "border-[#DC5849] bg-[#DC5849]/20 text-gossamer shadow-[0_0_20px_rgba(220,88,73,0.28)]"
                  : "border-white/20 bg-white/5 text-summer-blush/80 hover:border-white/45 hover:text-gossamer"
              }`}
            >
              {info.label} · {info.date} ({count})
            </button>
          );
        })}
      </div>

      {/* Day-wise Event Sections */}
      <div className="mt-12 sm:mt-16 space-y-14 sm:space-y-20">
        {visibleDays.map((day) => {
          const info = EVENT_DAYS[day];
          const events = getEventsByDay(day);

          return (
            <section
              key={day}
              aria-labelledby={`events-day-${day}`}
              className="scroll-mt-28"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                <div className="flex items-center gap-3">
                  <CalendarDays
                    className="size-5 text-[#DC5849] shrink-0"
                    aria-hidden="true"
                  />
                  <h2
                    id={`events-day-${day}`}
                    className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.16em] uppercase text-gossamer"
                  >
                    {info.label}
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-xs tracking-[0.14em] uppercase text-summer-blush/75">
                  <span className="font-sans">{info.date}</span>
                  <span aria-hidden="true" className="text-white/30">
                    /
                  </span>
                  <span className="font-display text-[#DC5849]">
                    {events.length} {events.length === 1 ? "Event" : "Events"}
                  </span>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <article
                    key={event.id}
                    className="group relative flex min-h-48 flex-col justify-between overflow-hidden rounded-2xl border border-[#CD4A52]/35 bg-[#12090b]/75 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#DC5849]/85 hover:bg-[#1a0c0f]/85 hover:shadow-[0_16px_40px_rgba(200,61,60,0.28)]"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#DC5849]/75 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-xs tracking-[0.2em] uppercase text-[#DC5849]">
                          {String(event.id).padStart(2, "0")}
                        </span>
                        <span className="rounded-full border border-[#DC5849]/35 bg-[#DC5849]/10 px-2.5 py-0.5 font-sans text-[10px] tracking-[0.12em] uppercase text-summer-blush/85">
                          {info.label}
                        </span>
                      </div>

                      <h3 className="mt-4 font-display text-lg font-medium tracking-[0.04em] text-gossamer leading-snug">
                        {event.name}
                      </h3>
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-3">
                      <p className="font-sans text-[10.5px] tracking-widest uppercase text-summer-blush/65">
                        {info.date} · Nakshatra NSUT
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
