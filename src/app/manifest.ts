import type { MetadataRoute } from "next";

// Lets the phone "Add to Home Screen" open the app full screen like a real app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sketch Practice",
    short_name: "Sketches",
    description: "Daily drawing practice, a sketch journal and a streak.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f6f0e3",
    theme_color: "#f6f0e3",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
