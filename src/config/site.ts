export const siteName = "AMAC Group";
export const siteEmail = "info@amacgroup-eg.com";
export const sitePhone = "+201000264168";
export const siteFacebook = "https://www.facebook.com/amacgroup.eg";
export const exportEmail = "exportation@amacgroup-eg.com";

export function normalizeEmailTypo(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed.replace(/^(?:expotation|exportaion)@/i, "exportation@") : "";
}
export const siteWhatsAppNumber = "+20 10 00264168";
export const siteWhatsAppDigits = "201000264168";
export const siteSocialLinks = {
  Facebook: "https://web.facebook.com/amacgroup.eg/",
  Instagram: "https://www.instagram.com/amacgroup.eg/",
  TikTok: "https://www.tiktok.com/@amacgroup.eg",
  LinkedIn: "https://www.linkedin.com/in/amacgroup-eg/",
} as const;
export const siteLogo = "/images/amac-logo.png";
export const siteShareImage = "/images/hero-desktop.jpg";

export function getSiteOrigin() {
  return new URL(process.env.AMAC_SITE_URL?.trim() || "https://amacgroup-eg.com").origin;
}

export function absoluteSiteUrl(path: string) {
  return new URL(path, getSiteOrigin()).href;
}
