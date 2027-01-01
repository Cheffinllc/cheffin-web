import { siteConfig } from "./site-config";
import {
  canonicalToPublicSlug,
  resolveCanonicalExperienceId,
  type CanonicalExperienceId,
  type PublicExperienceSlug,
} from "./booking-domain";

export type ExperienceId = PublicExperienceSlug;

export type ExperienceStep = {
  title: string;
  description: string;
};

export type ExperienceFaq = {
  question: string;
  answer: string;
};

export type ExperienceHeroConfig = {
  imageSrc: string;
  imageAlt: string;
  objectPosition: string;
  layout: "overlay" | "editorial-below";
  textPosition: "center-left" | "top-left";
  gradient: "private-dining" | "meal-prep" | "events-celebrations" | "none";
  textTheme: "dark" | "light";
};

export type ExperienceDefinition = {
  id: ExperienceId;
  canonicalId: CanonicalExperienceId;
  title: string;
  cardDescription: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition: string;
  hero: ExperienceHeroConfig;
  editorialHeadline: string;
  heroDescription: string;
  introductionHeadline: string;
  introduction: string;
  inclusionsIntroduction: string;
  inclusions: readonly string[];
  occasionsIntroduction: string;
  occasions: readonly string[];
  processNote: string;
  processSteps: readonly ExperienceStep[];
  faqs: readonly ExperienceFaq[];
  metaDescription: string;
  relatedExperienceIds: readonly ExperienceId[];
};

export const experienceDefinitions: readonly ExperienceDefinition[] = [
  {
    id: "private-dining",
    canonicalId: "private-dining",
    title: siteConfig.labels.privateDining,
    cardDescription: "A thoughtfully prepared dinner, made just for your table.",
    imageSrc: "/images/editorial/private-dining.png",
    imageAlt:
      "Herb-crusted lamb with roasted vegetables served at an intimate dinner table.",
    imagePosition: "50% 50%",
    hero: {
      imageSrc: "/images/heroes/private-dining-hero.png",
      imageAlt:
        "A plated lamb dinner beside a glass of wine and candlelight.",
      objectPosition: "84% 50%",
      layout: "overlay",
      textPosition: "center-left",
      gradient: "private-dining",
      textTheme: "light",
    },
    editorialHeadline: "An exceptional table. Entirely yours.",
    heroDescription:
      "A restaurant-quality meal in your own space, shaped around the occasion and the way you like to gather.",
    introductionHeadline: "A more personal way to share a meal",
    introduction:
      "Bring the feeling of a considered dinner to your own space. A chef can shape the menu and preparation around an intimate dinner, a romantic occasion or a family gathering. Menu, service and setup details are discussed with the selected chef and depend on the experience.",
    inclusionsIntroduction:
      "The final arrangement is confirmed with your selected chef. It may include:",
    inclusions: [
      "A menu shaped around your preferences and occasion",
      "Professional chef preparation in your own space",
      "Restaurant-quality dining for a personal gathering",
    ],
    occasionsIntroduction:
      "A thoughtful fit for a meal shared with the people who matter.",
    occasions: [
      "Intimate dinners and romantic occasions",
      "Family gatherings and time together at home",
      "A restaurant-quality experience in your own space",
    ],
    processNote:
      "These are the intended planning steps. Specific arrangements depend on the selected chef and experience.",
    processSteps: [
      {
        title: "Share the occasion",
        description:
          "Start with the kind of gathering, your setting and the preferences that matter to you.",
      },
      {
        title: "Shape the details",
        description:
          "Discuss menu ideas, preparation and service directly as part of the selected arrangement.",
      },
      {
        title: "Enjoy your table",
        description:
          "When your experience is arranged, settle in and share the meal with your guests.",
      },
    ],
    faqs: [
      {
        question: "Can the menu reflect dietary preferences?",
        answer:
          "Dietary preferences can be discussed during planning. Menu options and adjustments depend on the selected chef and experience and should be confirmed in advance.",
      },
      {
        question: "Where can a private dining experience take place?",
        answer:
          "The experience is intended for your own space or another agreed setting. Whether a location can be accommodated depends on the chef and the arrangements.",
      },
      {
        question: "What is included?",
        answer:
          "Menus, preparation and service vary by chef. The exact details should be agreed before booking; this website does not currently accept reservations.",
      },
    ],
    metaDescription:
      "Explore personal, chef-prepared private dining for intimate dinners, romantic occasions and family gatherings in your own space.",
    relatedExperienceIds: [
      "events-celebrations",
      "culinary-experiences",
      "meal-prep",
    ],
  },
  {
    id: "meal-prep",
    canonicalId: "meal-prep",
    title: siteConfig.labels.personalMealPrep,
    cardDescription: "A little more ease, and a lot more good food, all week.",
    imageSrc: "/images/editorial/meal-prep.png",
    imageAlt:
      "Salmon, asparagus, tomatoes, and grains portioned into glass meal containers.",
    imagePosition: "50% 50%",
    hero: {
      imageSrc: "/images/heroes/meal-prep-hero.png",
      imageAlt:
        "Salmon meals in glass containers with fresh herbs and lemon.",
      objectPosition: "80% 50%",
      layout: "overlay",
      textPosition: "center-left",
      gradient: "meal-prep",
      textTheme: "dark",
    },
    editorialHeadline: "Eat exceptionally. Live effortlessly.",
    heroDescription:
      "Chef-prepared meals guided by your preferences and everyday routine, with the details shaped around your selected service.",
    introductionHeadline: "A week that feels a little easier",
    introduction:
      "Personal meal prep brings considered cooking into the rhythm of everyday life. Weekly menus, dietary preferences, preparation and storage are discussed with the selected chef, so the arrangement can reflect how you like to eat and live.",
    inclusionsIntroduction:
      "The format is tailored with your selected chef. It may include:",
    inclusions: [
      "Weekly menus shaped around your preferences",
      "Chef-prepared meals arranged for convenient storage",
      "An everyday plan with flexibility to suit your routine",
    ],
    occasionsIntroduction:
      "Designed to bring ease to the everyday, rather than a single occasion.",
    occasions: [
      "Weekday lunches and dinners",
      "A more considered routine through a busy week",
      "Meals guided by your dietary preferences",
    ],
    processNote:
      "Menu, timing, storage and service details depend on the selected chef and arrangement.",
    processSteps: [
      {
        title: "Share your routine",
        description:
          "Talk through your preferences, dietary considerations and how you want meals to fit your week.",
      },
      {
        title: "Plan the menu",
        description:
          "Discuss a weekly menu and meal format with the selected chef.",
      },
      {
        title: "Make room for ease",
        description:
          "Preparation, delivery or storage details are confirmed as part of the agreed arrangement.",
      },
    ],
    faqs: [
      {
        question: "Can I share dietary preferences?",
        answer:
          "You can share dietary preferences for consideration. Suitable menu options and any adjustments depend on the selected chef and should be confirmed before booking.",
      },
      {
        question: "How are meals stored?",
        answer:
          "Storage and packaging arrangements depend on the selected chef, menu and service. Confirm the details as part of planning.",
      },
      {
        question: "Can meal prep work around my routine?",
        answer:
          "Frequency, meal choices and timing are discussed as part of the service arrangement and depend on the selected chef.",
      },
    ],
    metaDescription:
      "Discover personal meal prep with chef-prepared weekly menus shaped around dietary preferences, convenient storage and everyday flexibility.",
    relatedExperienceIds: [
      "private-dining",
      "culinary-experiences",
      "events-celebrations",
    ],
  },
  {
    id: "events-celebrations",
    canonicalId: "events",
    title: siteConfig.labels.eventsCelebrations,
    cardDescription: "Bring everyone together around something wonderful.",
    imageSrc: "/images/editorial/events-celebrations.png",
    imageAlt:
      "A candlelit outdoor dining table arranged with flowers and place settings.",
    imagePosition: "50% 50%",
    hero: {
      imageSrc: "/images/heroes/events-celebrations-hero.png",
      imageAlt:
        "An outdoor celebration table with candlelight, flowers, and place settings.",
      objectPosition: "50% 50%",
      layout: "overlay",
      textPosition: "top-left",
      gradient: "events-celebrations",
      textTheme: "light",
    },
    editorialHeadline: "Gather beautifully.",
    heroDescription:
      "Bring people together over a thoughtful meal for the milestones, celebrations and moments worth sharing.",
    introductionHeadline: "Make room for the moment",
    introduction:
      "From an intimate celebration to a gathering with colleagues, a chef-led experience can make the meal part of the occasion. Menu, setting, guest count and service details are discussed with the selected chef and depend on the event.",
    inclusionsIntroduction:
      "The event format is shaped around your gathering and may include:",
    inclusions: [
      "A menu considered for the occasion and your guests",
      "Chef-prepared dining arranged for the selected setting",
      "Service details discussed as part of the event plan",
    ],
    occasionsIntroduction:
      "A considered way to bring people together for:",
    occasions: [
      "Birthdays, anniversaries and holiday celebrations",
      "Intimate weddings and special occasions",
      "Corporate gatherings and shared milestones",
    ],
    processNote:
      "Event scope, venue, menu and service arrangements must be confirmed with the selected chef.",
    processSteps: [
      {
        title: "Imagine the gathering",
        description:
          "Share the occasion, setting, guest count and the feeling you want the meal to have.",
      },
      {
        title: "Discuss the details",
        description:
          "Work through menu possibilities and event arrangements with the selected chef.",
      },
      {
        title: "Gather around the table",
        description:
          "Enjoy the occasion once the scope and service details have been agreed.",
      },
    ],
    faqs: [
      {
        question: "What kinds of gatherings can this experience suit?",
        answer:
          "It can be considered for birthdays, anniversaries, intimate weddings, corporate gatherings, holiday celebrations and other special occasions, subject to the chef and setting.",
      },
      {
        question: "Can the experience fit our venue?",
        answer:
          "Venue, guest count, menu and setup should be discussed in advance. What can be accommodated depends on the selected chef and space.",
      },
      {
        question: "Can the menu reflect dietary preferences?",
        answer:
          "Dietary preferences can be shared during planning. Menu options and adjustments depend on the chef and event arrangement.",
      },
    ],
    metaDescription:
      "Explore chef-led dining for birthdays, anniversaries, intimate weddings, corporate gatherings and other special occasions.",
    relatedExperienceIds: [
      "private-dining",
      "culinary-experiences",
      "meal-prep",
    ],
  },
  {
    id: "culinary-experiences",
    canonicalId: "culinary",
    title: siteConfig.labels.culinaryExperiences,
    cardDescription: "Make the occasion about more than what’s on the plate.",
    imageSrc: "/images/editorial/culinary-experiences.png",
    imageAlt:
      "A chef leads guests through a hands-on cooking experience in a kitchen.",
    imagePosition: "50% 50%",
    hero: {
      imageSrc: "/images/heroes/culinary-experiences-hero.png",
      imageAlt:
        "A chef prepares a dish as guests gather around and take part.",
      objectPosition: "50% 50%",
      layout: "editorial-below",
      textPosition: "center-left",
      gradient: "none",
      textTheme: "dark",
    },
    editorialHeadline: "Something wonderful to learn.",
    heroDescription:
      "Get hands-on with cooking through a private lesson, a group experience or a shared discovery shaped around the occasion.",
    introductionHeadline: "Good food is even better shared",
    introduction:
      "Culinary experiences make space to learn, cook and discover together. A chef may guide an interactive class or private instruction; group and team-building formats depend on the selected chef, setting and arrangement.",
    inclusionsIntroduction:
      "The learning format is agreed with the selected chef and may include:",
    inclusions: [
      "Interactive cooking classes and private culinary instruction",
      "Group experiences and team-building activities",
      "A shared opportunity to learn, cook and discover",
    ],
    occasionsIntroduction:
      "Bring people together around a little curiosity and creativity.",
    occasions: [
      "A hands-on class with friends or family",
      "Group experiences and team-building activities",
      "Private instruction shaped around an interest in cooking",
    ],
    processNote:
      "Class format, level, group size and setting depend on the selected chef and experience.",
    processSteps: [
      {
        title: "Choose what to explore",
        description:
          "Share the kind of cooking, learning or group experience you have in mind.",
      },
      {
        title: "Shape the session",
        description:
          "Discuss format, setting and any group considerations with the selected chef.",
      },
      {
        title: "Cook and discover",
        description:
          "Take part in the agreed experience and enjoy what you make together.",
      },
    ],
    faqs: [
      {
        question: "Do I need prior cooking experience?",
        answer:
          "The format and level of instruction can be discussed with the chef. A suitable session depends on the selected class and chef.",
      },
      {
        question: "Can groups participate?",
        answer:
          "Group classes and team-building experiences may be arranged where available, depending on the chef, setting and group needs.",
      },
      {
        question: "What kinds of sessions are possible?",
        answer:
          "Formats may include interactive cooking classes, private culinary instruction or shared discovery. Offerings depend on the selected chef.",
      },
    ],
    metaDescription:
      "Explore interactive cooking classes, private culinary instruction, group experiences and shared discovery with a chef.",
    relatedExperienceIds: [
      "private-dining",
      "events-celebrations",
      "meal-prep",
    ],
  },
];

export function getExperienceById(
  id: string,
): ExperienceDefinition | undefined {
  const canonicalId = resolveCanonicalExperienceId(
    id as CanonicalExperienceId | PublicExperienceSlug,
  );
  if (!canonicalId) {
    return undefined;
  }
  return experienceDefinitions.find(
    (experience) => experience.canonicalId === canonicalId,
  );
}

export function experiencePath(
  id: CanonicalExperienceId | ExperienceId,
): `/experiences/${ExperienceId}` {
  const canonicalId = resolveCanonicalExperienceId(id);
  if (!canonicalId) {
    throw new Error(`Unsupported experience identifier: ${id}`);
  }
  const slug = canonicalToPublicSlug(canonicalId);
  return `/experiences/${slug}`;
}

export function bookingPath(
  id: CanonicalExperienceId | ExperienceId,
): `/book/${ExperienceId}` {
  const canonicalId = resolveCanonicalExperienceId(id);
  if (!canonicalId) {
    throw new Error(`Unsupported experience identifier: ${id}`);
  }
  const slug = canonicalToPublicSlug(canonicalId);
  return `/book/${slug}`;
}
