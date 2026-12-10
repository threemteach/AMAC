export const siteName = "AMAC Group";
export const siteEmail = "info@amacgroup-eg.com";
export const sitePhone = "+201025701310";
export const siteFacebook = "https://www.facebook.com/amacgroup.eg";
export const exportEmail = "exportation@amacgroup-eg.com";
export const siteLogo = "/images/amac-logo.png";
export const siteShareImage = "/images/farm.png";

export function getSiteOrigin() {
  return new URL(process.env.AMAC_SITE_URL?.trim() || "https://amacgroup-eg.com").origin;
}

export function absoluteSiteUrl(path: string) {
  return new URL(path, getSiteOrigin()).href;
}
