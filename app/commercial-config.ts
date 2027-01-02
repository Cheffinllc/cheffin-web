export type CurrencyCode = "USD";

/**
 * Approved Private Dining culinary budget architecture.
 *
 * The culinary budget is the per-guest food component only. Labor, booking
 * charges, travel, taxes, enhancements and gratuity are calculated by a future
 * commercial engine and are intentionally not represented here.
 */
export type CulinaryBudgetBasis = "per-guest";

export type CulinaryBudgetOptionId =
  | "100-149"
  | "150-199"
  | "200-249"
  | "250-299"
  | "300-plus"
  | "custom"
  | "flexible";

export type CulinaryBudgetOption =
  | {
      id: Exclude<CulinaryBudgetOptionId, "custom" | "flexible">;
      kind: "range";
      label: string;
      minUsd: number;
      maxUsd: number | null;
    }
  | { id: "custom"; kind: "custom"; label: string }
  | { id: "flexible"; kind: "flexible"; label: string };

export const privateDiningCulinaryBudget = {
  currency: "USD" as CurrencyCode,
  basis: "per-guest" as CulinaryBudgetBasis,
  minimumPerGuestUsd: 100,
  options: [
    { id: "100-149", kind: "range", label: "$100–$149 per guest", minUsd: 100, maxUsd: 149 },
    { id: "150-199", kind: "range", label: "$150–$199 per guest", minUsd: 150, maxUsd: 199 },
    { id: "200-249", kind: "range", label: "$200–$249 per guest", minUsd: 200, maxUsd: 249 },
    { id: "250-299", kind: "range", label: "$250–$299 per guest", minUsd: 250, maxUsd: 299 },
    { id: "300-plus", kind: "range", label: "$300+ per guest", minUsd: 300, maxUsd: null },
    { id: "custom", kind: "custom", label: "Custom amount" },
    { id: "flexible", kind: "flexible", label: "I'm flexible. Guide me." },
  ] as readonly CulinaryBudgetOption[],
  copy: {
    heading: "What is your budget?",
    supporting:
      "Private Dining menus start at $100 per guest. Tell us your preferred culinary budget, and we'll tailor your experience accordingly.",
    fieldLabel: "Preferred culinary budget per guest (USD)",
    customAmountLabel: "Your preferred amount per guest (USD)",
    disclosure:
      "Your culinary budget excludes labor, booking charges, chef travel, applicable taxes and optional enhancements. Your personalized proposal will include a complete price breakdown.",
    experienceStartingAt: "Starting at $100 per guest",
    experienceDisclosure:
      "Culinary budget per guest. Additional experience charges apply; your personalized proposal will include the complete price breakdown.",
  },
  excludedFromCulinaryBudget: [
    "Chef labor",
    "Cheffin booking charges",
    "Chef travel and mileage",
    "Applicable state and local taxes",
    "Optional experience enhancements",
    "Optional gratuity",
  ],
} as const;

export const culinaryBudgetOptionIds: readonly CulinaryBudgetOptionId[] =
  privateDiningCulinaryBudget.options.map((option) => option.id);

export function isCulinaryBudgetOptionId(value: unknown): value is CulinaryBudgetOptionId {
  return typeof value === "string" && (culinaryBudgetOptionIds as readonly string[]).includes(value);
}

export function getCulinaryBudgetOption(id: CulinaryBudgetOptionId): CulinaryBudgetOption {
  const option = privateDiningCulinaryBudget.options.find((candidate) => candidate.id === id);
  if (!option) {
    throw new Error(`Unsupported culinary budget option: ${id}`);
  }
  return option;
}

export type CustomCulinaryBudgetParseResult =
  | { ok: true; amountUsd: number }
  | { ok: false; message: string };

/**
 * Parse a customer-entered custom culinary budget. Accepts whole or two-decimal
 * USD amounts with optional "$" and thousands separators. Rejects non-numeric,
 * negative, zero and below-minimum values.
 */
export function parseCustomCulinaryBudgetAmount(
  raw: string | number | null | undefined,
): CustomCulinaryBudgetParseResult {
  const minimum = privateDiningCulinaryBudget.minimumPerGuestUsd;
  const belowMinimum = `Custom culinary budget must be at least $${minimum} per guest.`;

  if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) {
    return { ok: false, message: "Enter your preferred culinary budget per guest." };
  }

  let amount: number;
  if (typeof raw === "number") {
    amount = raw;
  } else {
    const cleaned = raw.trim().replace(/^\$/, "").replace(/,/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
      return { ok: false, message: "Enter a valid US dollar amount, for example 175." };
    }
    amount = Number(cleaned);
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, message: "Enter a valid US dollar amount, for example 175." };
  }
  if (Math.round(amount * 100) !== amount * 100) {
    return { ok: false, message: "Enter a valid US dollar amount with no more than two decimals." };
  }
  if (amount < minimum) {
    return { ok: false, message: belowMinimum };
  }
  return { ok: true, amountUsd: amount };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export type CommercialConfiguration = {
  launchCurrency: CurrencyCode;
  pricingModel: "hybrid";
  ingredientsIncludedInAgreedServicePrice: true;
  ingredientsProcuredByChef: true;
  chefCompensation: {
    kind: "fixed-per-event";
    derivedFromCustomerSpendPercentage: false;
  };
  customerDeposit: {
    percentOfAgreedProposal: 50;
    timing: "upon-proposal-acceptance";
  };
  remainingBalance: {
    timing: "before-service";
    terms: "according-to-agreed-terms";
  };
  gratuity: {
    optionalPostEvent: true;
  };
  chefPayoutDocumentationRequired: true;
  chefPayoutEligibilityRequirements: true;
  unresolvedPolicies: readonly string[];
};

export const commercialConfig: CommercialConfiguration = {
  launchCurrency: "USD",
  pricingModel: "hybrid",
  ingredientsIncludedInAgreedServicePrice: true,
  ingredientsProcuredByChef: true,
  chefCompensation: {
    kind: "fixed-per-event",
    derivedFromCustomerSpendPercentage: false,
  },
  customerDeposit: {
    percentOfAgreedProposal: 50,
    timing: "upon-proposal-acceptance",
  },
  remainingBalance: {
    timing: "before-service",
    terms: "according-to-agreed-terms",
  },
  gratuity: {
    optionalPostEvent: true,
  },
  chefPayoutDocumentationRequired: true,
  chefPayoutEligibilityRequirements: true,
  unresolvedPolicies: [
    "Exact payment processor",
    "Tax calculation policy",
    "Refund policy",
    "Cancellation fees",
    "Chef payout timing",
    "Required chef documentation",
  ],
};
