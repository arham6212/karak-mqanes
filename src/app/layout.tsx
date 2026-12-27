import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces/standard.css";
import "@fontsource-variable/fraunces/standard-italic.css";
import "@fontsource-variable/noto-sans-arabic";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://karakmqanes.com"),
  title: "Karak Mqanes | كرك مقانيص — Karak, the Qatari way",
  description:
    "Discover Karak Mqanes, serving cardamom karak, fresh chapati and Qatari favourites since 2013. Browse the menu and find a takeaway or Signature branch in Qatar.",
  icons: { icon: "/brand/logos/favicon-black-logo.webp" },
  openGraph: {
    title: "Karak Mqanes | كرك مقانيص",
    description: "Karak, the Qatari way. Explore the menu and find a branch near you.",
    images: ["/editorial/karak-pour.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#fffcf5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
