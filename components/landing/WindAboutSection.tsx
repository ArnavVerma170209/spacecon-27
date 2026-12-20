import Image from "next/image";
import GlassSurface from "@/components/ui/GlassSurface";

/**
 * Wind / Celestial "About SpaceCon" section.
 * Uses layer-1-celestial.png, cloud transitions, and wind wisps
 * paired with a frosted glassmorphic card styled from brandkit.pdf.
 */
export function WindAboutSection() {
  return (
    <section
      id="about-us"
      aria-labelledby="about-spacecon-heading"
      className="relative w-full min-h-[100svh] sm:min-h-[760px] lg:min-h-[900px] overflow-hidden bg-[#5A81B6]"
    >
      {/* Base Celestial Sky Backdrop */}
      <Image
        src="/landing/backgrounds/layer-1-celestial.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center select-none pointer-events-none"
      />

      {/* Soft sky radial highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_45%_10%,rgba(255,255,255,0.28)_0%,rgba(175,201,222,0.08)_45%,rgba(47,91,144,0.25)_100%)]"
      />

      {/* Flowing Wind Wisps */}
      <div
        aria-hidden="true"
        className="animate-wind-drift absolute left-[-4%] bottom-[16%] z-[3] w-[320px] sm:w-[480px] lg:w-[620px] h-[110px] sm:h-[150px] pointer-events-none select-none opacity-80"
      >
        <Image
          src="/landing/clouds/wisp-1.png"
          alt=""
          fill
          sizes="620px"
          className="object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="animate-wind-drift-reverse absolute right-[2%] top-[24%] z-[3] w-[220px] sm:w-[320px] lg:w-[380px] h-[140px] sm:h-[200px] pointer-events-none select-none opacity-65"
      >
        <Image
          src="/landing/clouds/wisp-2.png"
          alt=""
          fill
          sizes="380px"
          className="object-contain"
        />
      </div>

      {/* Celestial Wind Goddess (left side, opposite the About SpaceCon card) */}
      <div
        aria-hidden="true"
        className="animate-wind-drift pointer-events-none select-none absolute -left-[14%] sm:-left-[6%] lg:left-[0%] xl:left-[2%] bottom-[2%] sm:bottom-[0%] z-[5] w-[260px] sm:w-[390px] md:w-[460px] lg:w-[540px] xl:w-[620px] aspect-[1500/2000] opacity-45 sm:opacity-65 lg:opacity-100"
      >
        <Image
          src="/landing/characters/wind-goddess.png"
          alt=""
          fill
          priority
          sizes="(max-width: 640px) 260px, (max-width: 1024px) 460px, 620px"
          className="object-contain object-bottom drop-shadow-[0_18px_40px_rgba(37,59,98,0.22)]"
        />
      </div>

      {/* Content Container: Right-aligned GlassSurface card matching mockup */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] sm:min-h-[760px] lg:min-h-[900px] max-w-7xl items-center justify-center lg:justify-end px-4 sm:px-10 lg:px-16 pt-24 pb-36 sm:pt-36 sm:pb-44 lg:pt-40 lg:pb-[18%]">
        <GlassSurface
          width="100%"
          height="auto"
          borderRadius={28}
          borderWidth={0.07}
          brightness={55}
          opacity={0.9}
          blur={12}
          displace={0.6}
          backgroundOpacity={0.18}
          saturation={1.25}
          distortionScale={-160}
          redOffset={0}
          greenOffset={8}
          blueOffset={16}
          className="w-full max-w-[540px] shadow-[0_24px_64px_rgba(37,59,98,0.22)]"
        >
          <div className="w-full px-4 py-5 sm:px-8 sm:py-8 text-left">
            <h2
              id="about-spacecon-heading"
              className="font-display text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-[0.12em] uppercase text-[#1f2c44] drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]"
            >
              ABOUT SPACECON
            </h2>

            <div className="mt-4 sm:mt-5 space-y-3 sm:space-y-4 font-sans text-[11px] sm:text-[12.5px] leading-[1.8] sm:leading-[1.85] tracking-[0.055em] uppercase text-[#1f2c44]/95 font-medium">
              <p>
                SpaceCon 2027 is the 3rd edition of NSUT&apos;s annual Space
                Science and Technology conclave, hosted by Nakshatra - The
                Astronomy and Mathematics Society of NSUT.
              </p>
              <p>
                Rooted in mythology and cosmic discovery, SpaceCon brings together
                builders, thinkers, and explorers across flagship competitions,
                hackathons, astronomy quizzes, and immersive challenges.
              </p>
            </div>
          </div>
        </GlassSurface>
      </div>

    </section>
  );
}
