export type CurrencyCode = "USD";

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
