import Image from "next/image";
import GlassSurface from "@/components/ui/GlassSurface";

/**
 * Earth / Underground cavern section framed by gold/green crystals and stone ruins,
 * with a blank warm dark-amber GlassSurface card placeholder.
 */
export function UndergroundSection() {
  return (
    <section
      id="contact"
      aria-label="Underground section"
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

      {/* Blank GlassSurface Card Placeholder */}
      <div className="relative z-10 mx-auto flex min-h-svh sm:min-h-195 lg:min-h-225 max-w-5xl flex-col items-center justify-center px-4 sm:px-10 pt-[24%] pb-16 sm:pt-48 sm:pb-20 lg:pt-[24%] lg:pb-24">
        <div className="w-full max-w-3xl">
          <GlassSurface
            width="100%"
            height="auto"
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
            className="w-full border border-[#d6a84e]/35 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <div className="min-h-60 sm:min-h-72 w-full rounded-[18px] bg-linear-to-br from-[#1f170d]/76 via-[#14100a]/82 to-[#0e0b07]/86" />
          </GlassSurface>
        </div>
      </div>
    </section>
  );
}
