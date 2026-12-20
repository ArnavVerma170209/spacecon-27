import Hero from "@/components/sections/Hero";
import { OceanicSection } from "@/components/landing/OceanicSection";
import { RagnarokEventsSection } from "@/components/landing/RagnarokEventsSection";
import {
  FireToWaterTransition,
  HeroToWindTransition,
  WaterToEarthTransition,
  WindToRagnarokTransition,
} from "@/components/landing/SectionTransitions";
import { UndergroundSection } from "@/components/landing/UndergroundSection";
import { WindAboutSection } from "@/components/landing/WindAboutSection";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen w-full overflow-x-hidden bg-page-background text-[#F7EBE3]">
        {/* Arnav's Space-Themed Hero (+ Starfield, Moon, Astronaut) */}
        <Hero />

        {/* Unclipped Cloud Bank Seam: Space -> Wind */}
        <HeroToWindTransition />

        {/* Wind / Celestial Section: About SpaceCon */}
        <WindAboutSection />

        {/* Unclipped Storm & Ember Seam: Wind -> Ragnarok */}
        <WindToRagnarokTransition />

        {/* Ragnarok / Fire Section: Events */}
        <RagnarokEventsSection />

        {/* Fire -> Water Transition: Lava into Ocean */}
        <FireToWaterTransition />

        {/* Water / Oceanic Section: Conclave Highlights */}
        <OceanicSection />

        {/* Water -> Earth Transition: Shoreline into Cavern */}
        <WaterToEarthTransition />

        {/* Earth / Underground Section: Contact & Footer */}
        <UndergroundSection />
      </main>
      <SiteFooter />
    </>
  );
}
