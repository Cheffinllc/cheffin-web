export type AppStatus = "development" | "prelaunch" | "launched";
import { applicationPromotionConfig, type ApplicationLaunchState } from "./app-config";

const labels = {
  experiences: "Experiences",
  ourChefs: "Our Chefs",
  howItWorks: "How It Works",
  cheffinApp: "Cheffin App",
  bookExperience: "Book an Experience",
  exploreExperiences: "Explore Experiences",
  discoverDifference: "Discover the Cheffin Difference",
  getToKnowExperience: "Get to Know the Experience",
  exploreOurChefs: "Explore Our Chefs",
  findMyChef: "Find My Chef",
  privateDining: "Private Dining",
  personalMealPrep: "Personal Meal Prep",
  eventsCelebrations: "Events & Celebrations",
  culinaryExperiences: "Culinary Experiences",
  aboutUs: "About Us",
  discoverCheffinApp: "Discover the Cheffin App",
  exploreExperience: "Explore Experience",
  browseExperiences: "Browse Experiences",
} as const;

export const appStatusMessages: Record<
  ApplicationLaunchState,
  { label: string; message: string }
> = {
  development: {
    label: "Coming Soon",
    message:
      "We’re shaping a more personal way to experience Cheffin, wherever you are.",
  },
  prelaunch: {
    label: "Coming Soon",
    message:
      "A more personal way to plan and enjoy your next great meal is on its way.",
  },
  launched: {
    label: "Now Launched",
    message:
      "A little more Cheffin, wherever the day takes you. Store links will appear here when they’re ready.",
  },
};

export const siteConfig = {
  labels,
  brandName: "Cheffin",
  tagline: "THE PERSONAL CHEF EXPERIENCE",
  title: "Cheffin | Personal Chef Experiences",
  description: `Remarkable chefs. Personal experiences. Wherever life happens. Learn about the upcoming ${labels.cheffinApp} and a more personal way to dine.`,
  announcement: "A new way to experience Cheffin is coming.",
  logos: {
    wordmarkOnLight: "/brand/logos/wordmark-light.svg",
    signatureCOnLight: "/brand/logos/emblem-black.svg",
  },
  appStatus: applicationPromotionConfig.launchState,
  copyrightYear: 2026,
  navigation: [
    { label: labels.experiences, href: "/experiences" },
    { label: labels.ourChefs, href: "/our-chefs" },
    { label: labels.howItWorks, href: "/#how-it-works" },
    { label: labels.cheffinApp, href: "/app" },
  ],
  bookingHref: "/#experiences",
} as const;
