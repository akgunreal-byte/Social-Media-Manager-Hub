export type PlatformKey =
  | "instagram"
  | "linkedin"
  | "facebook"
  | "x"
  | "tiktok"
  | "youtube"
  | "pinterest"
  | "snapchat"
  | "reddit"
  | "whatsapp";

export const PLATFORM_LABELS: Record<PlatformKey, string> = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  x: "X (Twitter)",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  snapchat: "Snapchat",
  reddit: "Reddit",
  whatsapp: "WhatsApp",
};
