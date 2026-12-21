import Image from "next/image";

/**
 * Water / Oceanic section featuring SpaceCon's sponsors.
 */
export function OceanicSection() {
  return (
    <section
      id="ocean"
      aria-labelledby="sponsors-heading"
      className="relative w-full min-h-svh sm:min-h-195 lg:min-h-225 overflow-hidden bg-[#041822]"
    >
      {/* Base Oceanic Underwater Ruins Backdrop */}
      <Image
        src="/landing/backgrounds/layer-3-oceanic.webp"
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#031923]/25"
      />

      {/* Layered Blue Mist & Splash Accents */}
      <div
        aria-hidden="true"
        className="animate-wind-drift pointer-events-none select-none hidden sm:block absolute -left-16 bottom-[12%] z-2 w-75 md:w-100 aspect-square opacity-45"
      >
        <Image
          src="/landing/effects/smoke-blue.webp"
          alt=""
          fill
          sizes="400px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="animate-wind-drift-reverse pointer-events-none select-none hidden md:block absolute -right-14 top-[18%] z-2 w-70 lg:w-90 aspect-square opacity-40"
      >
        <Image
          src="/landing/environment/water-splash.webp"
          alt=""
          fill
          sizes="360px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-2 h-40 sm:h-55 opacity-35 mask-[linear-gradient(to_bottom,transparent_0%,black_45%,transparent_100%)]"
      >
        <Image
          src="/landing/environment/water-wave.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>

      <div className="relative z-40 mx-auto flex min-h-svh sm:min-h-195 lg:min-h-225 max-w-5xl flex-col items-center justify-center px-4 py-24 text-center sm:px-10 sm:py-28">
        <header className="mb-8 sm:mb-10">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#82d8e6]">
            SpaceCon 2027
          </p>
          <h2
            id="sponsors-heading"
            className="mt-2 font-display text-4xl font-semibold tracking-[0.15em] uppercase text-[#f1fbff] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] sm:text-5xl lg:text-6xl"
          >
            Our Sponsors
          </h2>
          {/* <p className="mx-auto mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#e2f5fa] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-base">
            The partners helping us bring a universe of ideas to life.
          </p> */}
        </header>

        {/* <div className="grid w-full max-w-xl grid-cols-2 gap-3 sm:gap-5">
          {[
            {
              label: "Sponsor placeholder 1",
              icon: "/landing/logos/instagram.svg",
              color: "#E4405F",
            },
            {
              label: "Sponsor placeholder 2",
              icon: "/landing/logos/linkedin.svg",
              color: "#0A66C2",
            },
          ].map(({ label, icon, color }, index) => (
            <article
              key={label}
              className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-[#8cdce8]/30 bg-[#031923]/85 px-3 py-5 shadow-[0_16px_40px_rgba(0,0,0,0.4)] backdrop-blur-md transition-colors hover:border-[#8cdce8]/55 sm:min-h-40 sm:gap-4 sm:px-5"
              aria-label={label}
            >
              <span
                aria-hidden="true"
                className="size-10 sm:size-12"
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
              <p className="font-sans text-[10px] tracking-[0.16em] uppercase text-[#c5eaf0]/75 sm:text-xs">
                Sponsor {index + 1}
              </p>
            </article>
          ))}
        </div> */}
        <div className="text-4xl font-cinzel mt-20 ">
          Revealing Soon
        </div>
      </div>
    </section>
  );
}
