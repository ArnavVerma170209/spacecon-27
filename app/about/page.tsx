import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { WindAboutSection } from "@/components/landing/WindAboutSection";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "About | SpaceCon 2027",
  description:
    "Learn about SpaceCon 2027, NSUT's annual Space Science and Technology conclave.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen w-full overflow-x-hidden bg-[#0b0708] text-gossamer">
        <WindAboutSection />
      </main>
      <SiteFooter />
    </>
  );
}
