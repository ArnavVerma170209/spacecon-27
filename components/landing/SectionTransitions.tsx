import Image from "next/image";

/**
 * Dedicated panoramic Space -> Wind cloud bank (2000x750, transparent top).
 * Uses pure aspect ratio with proportional negative margins so the clouds
 * bridge Hero -> Wind cleanly at every viewport width with no hard line.
 */
export function HeroToWindTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative z-30 -mt-[23%] -mb-[10%] w-full overflow-x-clip"
    >
      <div className="relative w-full aspect-[2000/750] [mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)]">
        <Image
          src="/landing/transitions/space-to-wind.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>
    </div>
  );
}

/**
 * Dedicated panoramic Wind -> Fire transition image (2000x666, transparent top).
 * Uses pure aspect ratio with proportional negative margins so the center
 * valley never exposes a dark gap on mobile or desktop.
 */
export function WindToRagnarokTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative z-30 -mt-[22%] -mb-[7%] w-full overflow-x-clip"
    >
      <div className="relative w-full aspect-[2000/666] [mask-image:linear-gradient(to_bottom,black_0%,black_82%,transparent_100%)]">
        <Image
          src="/landing/transitions/wind-to-fire.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>
    </div>
  );
}

/**
 * Dedicated panoramic Fire -> Water transition (2000x1125, cropped to horizon band).
 * Equal proportional negative margins match half its height (34% / 2 = 17%) so
 * Ragnarok and Ocean meet seamlessly behind it at every viewport width.
 */
export function FireToWaterTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative z-30 -mt-[17%] -mb-[17%] w-full overflow-x-clip"
    >
      <div className="relative w-full aspect-[2000/680] [mask-image:linear-gradient(to_bottom,transparent_0%,black_24%,black_74%,transparent_100%)]">
        <Image
          src="/landing/transitions/fire-to-water.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[center_42%]"
        />
      </div>
    </div>
  );
}

/**
 * Dedicated panoramic Water -> Earth transition (2560x1628 upscaled & sharpened,
 * true edge-to-edge). Uses equal negative margins matching half its height so
 * Ocean & Earth meet seamlessly behind it with zero side or horizontal gaps.
 */
export function WaterToEarthTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative z-30 -mt-[21.4%] -mb-[21.4%] w-full overflow-x-clip"
    >
      <div className="relative w-full aspect-[2560/1096] [mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_84%,transparent_100%)]">
        <Image
          src="/landing/transitions/water-to-earth-hq.png"
          alt=""
          fill
          quality={95}
          sizes="100vw"
          className="object-cover object-[center_46%]"
        />
      </div>
    </div>
  );
}
