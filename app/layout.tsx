import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({ variable: "--font-baloo", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://how-to-mahjong.vercel.app"),
  title: "How to Mahjong",
  twitter: { card: "summary_large_image" },
  description: "Can hu or not? Ah Ma teaches you Singapore mahjong from zero, roasts you, and gives you a PhD.",
};
export const viewport: Viewport = { themeColor: "#0b5d4b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${baloo.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
