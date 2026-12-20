import Image from "next/image";

/**
 * Water / Oceanic section using layer-3-oceanic.webp, layered waves, splashes,
 * and blue mist (left blank for future content).
 */
export function OceanicSection() {
  return (
    <section
      id="ocean"
      aria-label="Oceanic section"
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
    </section>
  );
}
