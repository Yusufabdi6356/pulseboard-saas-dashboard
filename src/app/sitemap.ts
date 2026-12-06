import type { MetadataRoute } from "next";

// Everything else sits behind the demo sign-in.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://saas-dashboard-three-coral.vercel.app/login", priority: 1 }];
}
