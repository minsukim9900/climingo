import type { MetadataRoute } from "next";

const pwaBackgroundColor = "#f5efe4";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Climingo",
    short_name: "Climingo",
    description: "클라이밍 기록과 루트 파인딩을 돕는 서비스입니다.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: pwaBackgroundColor,
    theme_color: pwaBackgroundColor,
    icons: [
      {
        src: "/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
