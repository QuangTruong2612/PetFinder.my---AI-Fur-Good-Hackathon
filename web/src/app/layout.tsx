import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "SeenPaws — Cute Shelter Pets Waiting for a Friend",
  description:
    "Discover lovable shelter dogs and cats, find your pet's twin, and send tiny care gifts while they wait for a forever home.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="min-h-screen bg-[#fff8f1] font-sans text-[#43302b] antialiased">
        {children}
      </body>
    </html>
  );
}
