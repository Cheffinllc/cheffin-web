export type ApplicationLaunchState =
  | "development"
  | "prelaunch"
  | "launched";

export type ApplicationScreenshotConfig = {
  experienceDiscovery?: string;
  chefDiscoveryAndProfiles?: string;
  bookingPersonalization?: string;
};

export type ApplicationPromotionConfig = {
  launchState: ApplicationLaunchState;
  appleAppStoreUrl?: string;
  googlePlayStoreUrl?: string;
  qrCodeAsset?: string;
  announcementBannerVisible: boolean;
  popupVisible: boolean;
  popupDelayMs: number;
  popupDismissalDurationMs: number;
  launchDate?: string;
  screenshots: ApplicationScreenshotConfig;
};

export const applicationPromotionConfig: ApplicationPromotionConfig = {
  launchState: "development",
  appleAppStoreUrl: undefined,
  googlePlayStoreUrl: undefined,
  qrCodeAsset: undefined,
  announcementBannerVisible: true,
  popupVisible: true,
  popupDelayMs: 7000,
  popupDismissalDurationMs: 7 * 24 * 60 * 60 * 1000,
  launchDate: undefined,
  screenshots: {
    experienceDiscovery: "/images/app/cheffin-app-experience-discovery.png",
    chefDiscoveryAndProfiles:
      "/images/app/cheffin-app-chef-discovery-booking.png",
    bookingPersonalization:
      "/images/app/cheffin-app-chef-discovery-booking.png",
  },
};

export function isValidStoreUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function isApplicationPopupExcludedPath(pathname: string): boolean {
  return (
    pathname === "/app" ||
    pathname.startsWith("/book/") ||
    pathname.startsWith("/our-chefs/discover") ||
    pathname.startsWith("/our-chefs/concierge") ||
    /^\/our-chefs\/[^/]+/.test(pathname)
  );
}
