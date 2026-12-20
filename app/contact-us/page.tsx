import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { UndergroundSection } from "@/components/landing/UndergroundSection";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Contact Us | SpaceCon 2027",
  description:
    "Contact the SpaceCon 2027 team and connect with us through our official channels.",
};

export default function ContactUsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen w-full overflow-x-hidden bg-[#0b0708] text-gossamer">
        <UndergroundSection darkenBackground />
      </main>
      <SiteFooter />
    </>
  );
}
