import type { Metadata, Viewport } from "next";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/caveat/latin-700.css";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "@fontsource/chewy/latin-400.css";
import "@fontsource/rubik-wet-paint/latin-400.css";
import "./globals.css";
import { cookies } from "next/headers";
import { MODE_COOKIE, parseMode } from "@/lib/mode";
import { TeethStrip } from "@/components/teeth-strip";
import { AppNav } from "@/components/app-nav";

export const metadata: Metadata = {
  title: "Sketch Practice",
  description: "Daily drawing practice, a sketch journal and a streak.",
  applicationName: "Sketch Practice",
  icons: {
    icon: [{ url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: "Sketches", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F0E3" },
    { media: "(prefers-color-scheme: dark)", color: "#1E1D1B" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mode = parseMode((await cookies()).get(MODE_COOKIE)?.value);
  return (
    <html lang="en" data-mode={mode}>
      <body>
        {mode === "gross" && <TeethStrip />}
        <AppNav />
        <div className="app-content">{children}</div>
      </body>
    </html>
  );
}
