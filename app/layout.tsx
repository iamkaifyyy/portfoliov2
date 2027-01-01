import type { Metadata } from "next";
import { Caveat, Instrument_Serif, Inter } from "next/font/google";
import "lenis/dist/lenis.css";
import { LenisProvider } from "./components/LenisProvider";
import NeonSoundListener from "./components/NeonSoundListener";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Kaify Dev",
  description: "Portfolio",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className={`${inter.className} min-h-full flex flex-col bg-background text-foreground`}>
        <LenisProvider>
          {children}
          <NeonSoundListener />
        </LenisProvider>
      </body>
    </html>
  );
}
