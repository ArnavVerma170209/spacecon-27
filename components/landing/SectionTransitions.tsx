import Image from "next/image";

/**
 * Dedicated panoramic Space -> Wind cloud bank (2000x750, transparent top).
 * Uses proportional negative margins so the clouds always bridge the seam cleanly
 * without horizontal lines or flat-cropped edges.
 */
export function HeroToWindTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative z-30 -mt-[23%] -mb-[10%] w-full overflow-x-clip"
    >
      <div className="relative w-full min-h-[200px] sm:min-h-[280px] aspect-[2000/750] [mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)]">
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
 * Transparent icy-blue cloud peaks sit naturally over WindAboutSection while
 * the glowing ember base feathers smoothly into RagnarokEventsSection.
 */
export function WindToRagnarokTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative z-30 -mt-[21%] -mb-[7%] w-full overflow-x-clip"
    >
      <div className="relative w-full min-h-[230px] sm:min-h-[300px] aspect-[2000/666] [mask-image:linear-gradient(to_bottom,black_0%,black_82%,transparent_100%)]">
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
