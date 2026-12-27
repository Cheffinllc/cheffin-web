export type AppStatus = "development" | "prelaunch" | "launched";

export const siteConfig = {
  brandName: "Cheffin",
  tagline: "THE PERSONAL CHEF EXPERIENCE",
  title: "Cheffin | Personal chef experiences",
  description:
    "Remarkable chefs. Personal experiences. Wherever life happens. Discover a more personal way to dine with Cheffin.",
  announcement: "A new way to experience Cheffin is coming.",
  logos: {
    wordmarkOnLight: "/Brand/logos/wordmark-light.svg",
    signatureCOnLight: "/Brand/logos/emblem-black.svg",
  },
  appStatus: "development" as AppStatus,
  copyrightYear: 2026,
  navigation: [
    { label: "Experiences", href: "#experiences" },
    { label: "Our chefs", href: "#chefs" },
    { label: "How it works", href: "#how-it-works" },
    { label: "The app", href: "#the-app" },
  ],
  bookingHref: "#experiences",
} as const;
