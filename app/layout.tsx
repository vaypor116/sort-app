import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SORT — The world accepts more than money.",
  description: "Trade your skill for what you need. No cash required. SORT is the world's first value exchange marketplace.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
