import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  EB_Garamond,
  Montserrat,
  Poppins,
} from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel-family",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-eb-garamond",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat-family",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins-family",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SpaceCon 2027 | Nakshatra NSUT",
  description:
    "SpaceCon is NSUT's annual Space Science and Technology conclave hosted by Nakshatra - The Astronomy and Mathematics Society of NSUT.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${ebGaramond.variable} ${montserrat.variable} ${poppins.variable} ${cinzel.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ReactLenis root options={{ autoRaf: true, anchors: true }}>
          <Suspense
            fallback={<div className="min-h-screen bg-zinc-50 dark:bg-zinc-950" />}
          >
            <ClerkProvider
              signInUrl="/sign-in"
              signUpUrl="/sign-up"
              signInFallbackRedirectUrl="/admin"
              signUpFallbackRedirectUrl="/admin"
              afterSignOutUrl="/sign-in"
            >
              {children}
            </ClerkProvider>
          </Suspense>
        </ReactLenis>
      </body>
    </html>
  );
}
