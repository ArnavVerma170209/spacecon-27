import Image from "next/image";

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
      className="relative w-full min-h-175 md:min-h-[820px] lg:min-h-[900px] overflow-hidden bg-[#5A81B6]"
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
        className="animate-wind-drift pointer-events-none select-none absolute -left-[10%] sm:-left-[4%] lg:-left-[1%] xl:left-[2%] bottom-[2%] sm:bottom-[0%] z-[5] w-[300px] sm:w-[420px] md:w-[490px] lg:w-[560px] xl:w-[630px] aspect-[1500/2000] opacity-55 lg:opacity-100"
      >
        <Image
          src="/landing/characters/wind-goddess.png"
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 490px, 630px"
          className="object-contain object-bottom drop-shadow-[0_18px_40px_rgba(37,59,98,0.22)]"
        />
      </div>

      {/* Content Container: Right-aligned frosted glass card matching mockup */}
      <div className="relative z-10 mx-auto flex min-h-[700px] md:min-h-[820px] lg:min-h-[900px] max-w-7xl items-center justify-center lg:justify-end px-6 sm:px-10 lg:px-16 pt-36 pb-32 md:pt-44 md:pb-40">
        <div
          className="w-full max-w-[540px] rounded-[28px] border border-white/60 bg-gradient-to-br from-white/55 via-[#C6D7E1]/40 to-[#AFC9DE]/30 px-7 py-8 sm:px-11 sm:py-10 backdrop-blur-md shadow-[0_24px_64px_rgba(37,59,98,0.22),inset_0_1px_1px_rgba(255,255,255,0.75)]"
        >
          <h2
            id="about-spacecon-heading"
            className="font-display text-2xl sm:text-[28px] font-semibold tracking-[0.12em] uppercase text-[#1f2c44] drop-shadow-[0_1px_0_rgba(255,255,255,0.5)]"
          >
            ABOUT SPACECON
          </h2>

          <div className="mt-5 space-y-4 font-sans text-[11.5px] sm:text-[12.5px] leading-[1.85] tracking-[0.055em] uppercase text-[#1f2c44]/90 font-medium">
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
      </div>

    </section>
  );
}
