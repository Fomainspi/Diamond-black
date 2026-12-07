import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 metadataBase: new URL("https://diamondblack-ph.com"),
 title: { default: "Diamond Black Corporation | Build. Innovate. Expand.", template: "%s | Diamond Black Corporation" },
 description: "Diamond Black Corporation connects entrepreneurs, businesses, investors and professionals through business development, technology, media and strategic partnerships across the Philippines and Africa.",
 applicationName: "Diamond Black Corporation",
 openGraph: { type: "website", locale: "en_PH", siteName: "Diamond Black Corporation", title: "Diamond Black Corporation | Build. Innovate. Expand.", description: "Business development, technology, media and strategic partnerships connecting the Philippines and Africa.", url: "https://diamondblack-ph.com" },
 twitter: { card: "summary_large_image", title: "Diamond Black Corporation", description: "Build. Innovate. Expand." }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
