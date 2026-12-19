import { Suspense } from "react";
import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, Montserrat } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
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
      className={`h-full antialiased ${cinzel.variable} ${cormorant.variable} ${montserrat.variable}`}
    >
      <body className="min-h-full flex flex-col">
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
      </body>
    </html>
  );
}
