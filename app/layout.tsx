import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({ variable: "--font-baloo", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "How to Mahjong",
  description: "Can hu or not? Ah Ma teaches you Singapore mahjong in 3 minutes, and roasts you when you're wrong.",
};
export const viewport: Viewport = { themeColor: "#0b5d4b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${baloo.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
