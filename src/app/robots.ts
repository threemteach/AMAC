import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/media/"], disallow: ["/admin", "/api/"] },
    sitemap: absoluteSiteUrl("/sitemap.xml"),
  };
}
