import Hero from "@/components/sections/Hero";
import { RagnarokEventsSection } from "@/components/landing/RagnarokEventsSection";
import {
  HeroToWindTransition,
  WindToRagnarokTransition,
} from "@/components/landing/SectionTransitions";
import { WindAboutSection } from "@/components/landing/WindAboutSection";

export default function Home() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-page-background text-[#F7EBE3]">
      {/* Arnav's Space-Themed Hero (+ Navbar, Starfield, Moon, Astronaut) */}
      <Hero />

      {/* Unclipped Cloud Bank Seam: Space -> Wind */}
      <HeroToWindTransition />

      {/* Wind / Celestial Section: About SpaceCon */}
      <WindAboutSection />

      {/* Unclipped Storm & Ember Seam: Wind -> Ragnarok */}
      <WindToRagnarokTransition />

      {/* Ragnarok / Fire Section: Events */}
      <RagnarokEventsSection />

      {/* Oceanic Section (Blank placeholder) */}
      <section
        id="ocean"
        aria-label="Oceanic section placeholder"
        className="min-h-[75vh] w-full bg-[#0b0d12]"
      />

      {/* Underground / Earth Section: Contact & Footer (Blank placeholder) */}
      <section
        id="contact"
        aria-label="Underground section placeholder"
        className="min-h-[75vh] w-full bg-[#0b0d12]"
      />
    </main>
  );
}
