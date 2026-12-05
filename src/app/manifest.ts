import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Qorloop",
    short_name: "Qorloop",
    description: "All your marketplaces. One portal.",
    start_url: "/",
    display: "browser",
    background_color: "#004145",
    theme_color: "#004145",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
