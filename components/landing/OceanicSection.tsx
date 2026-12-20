import Image from "next/image";
import GlassSurface from "@/components/ui/GlassSurface";

const HIGHLIGHTS = [
  {
    value: "16+",
    label: "Flagship Events",
    detail: "Competitions, hackathons, quizzes, and strategy arenas.",
  },
  {
    value: "3",
    label: "Immersive Days",
    detail: "29, 30 & 31 January at Netaji Subhas University of Technology.",
  },
  {
    value: "3rd",
    label: "Annual Edition",
    detail: "Hosted by Nakshatra - Astronomy & Mathematics Society of NSUT.",
  },
];

/**
 * Water / Oceanic section using layer-3-oceanic.png, layered waves, splashes,
 * and blue mist paired with deep-teal tinted GlassSurface highlight cards.
 */
export function OceanicSection() {
  return (
    <section
      id="ocean"
      aria-labelledby="ocean-heading"
      className="relative w-full min-h-svh sm:min-h-195 lg:min-h-225 overflow-hidden bg-[#041822]"
    >
      {/* Base Oceanic Underwater Ruins Backdrop */}
      <Image
        src="/landing/backgrounds/layer-3-oceanic.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center select-none pointer-events-none"
      />

      {/* Subtle deep-teal atmospheric scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(65,180,205,0.14)_0%,rgba(4,24,34,0.38)_58%,rgba(3,16,24,0.72)_100%)]"
      />

      {/* Layered Blue Mist & Splash Accents */}
      <div
        aria-hidden="true"
        className="animate-wind-drift pointer-events-none select-none hidden sm:block absolute -left-16 bottom-[12%] z-[2] w-[300px] md:w-[400px] aspect-[1/1] opacity-45"
      >
        <Image
          src="/landing/effects/smoke-blue.png"
          alt=""
          fill
          sizes="400px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="animate-wind-drift-reverse pointer-events-none select-none hidden md:block absolute -right-14 top-[18%] z-[2] w-[280px] lg:w-[360px] aspect-[1/1] opacity-40"
      >
        <Image
          src="/landing/environment/water-splash.png"
          alt=""
          fill
          sizes="360px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-[2] h-[160px] sm:h-[220px] opacity-35 [mask-image:linear-gradient(to_bottom,transparent_0%,black_45%,transparent_100%)]"
      >
        <Image
          src="/landing/environment/water-wave.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex min-h-svh sm:min-h-195 lg:min-h-225 max-w-6xl flex-col items-center justify-center px-4 sm:px-10 lg:px-16 pt-[19%] pb-[23%] sm:pt-36 sm:pb-48 lg:pt-[18%] lg:pb-[23%]">
        <p className="font-sans text-[10.5px] sm:text-[11px] tracking-[0.22em] uppercase text-[#7fd3e6]">
          Beyond the Tides
        </p>
        <h2
          id="ocean-heading"
          className="mt-3 font-display text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-[0.16em] sm:tracking-[0.22em] uppercase text-gossamer text-center drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
        >
          THE CONCLAVE
        </h2>
        <p className="mt-3 sm:mt-4 max-w-xl text-center font-sans text-xs sm:text-sm leading-relaxed text-[#C6D7E1]/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
          Dive into three days of cosmic discovery, engineering challenges, and
          interdisciplinary exploration at NSUT.
        </p>

        {/* Deep-Teal GlassSurface Highlight Cards */}
        <div className="mt-10 sm:mt-14 grid w-full grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <GlassSurface
              key={item.label}
              width="100%"
              height="100%"
              borderRadius={22}
              borderWidth={0.07}
              brightness={48}
              opacity={0.92}
              blur={12}
              displace={0.6}
              backgroundOpacity={0}
              saturation={1.25}
              distortionScale={-160}
              redOffset={0}
              greenOffset={8}
              blueOffset={16}
              className="min-h-48 border border-[#6cc4d8]/35 transition-transform duration-300 hover:-translate-y-1 shadow-[0_18px_44px_rgba(0,0,0,0.45)]"
            >
              <div className="flex h-full w-full flex-col justify-between rounded-[14px] bg-linear-to-br from-[#072a38]/74 via-[#051e29]/80 to-[#04161f]/84 p-5 sm:p-6 text-left">
                <span className="font-display text-4xl sm:text-5xl font-semibold tracking-wider text-[#9be4f3] drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]">
                  {item.value}
                </span>
                <div className="mt-5">
                  <h3 className="font-display text-sm sm:text-base font-medium tracking-[0.12em] uppercase text-gossamer">
                    {item.label}
                  </h3>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-[#C6D7E1]/80">
                    {item.detail}
                  </p>
                </div>
              </div>
            </GlassSurface>
          ))}
        </div>
      </div>
    </section>
  );
}
