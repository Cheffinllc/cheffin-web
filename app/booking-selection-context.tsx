import { findChefById } from "./chef-data";

type BookingSelectionContextProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  experienceTitle: string;
  canonicalExperienceId: import("./booking-domain").CanonicalExperienceId;
};

function singleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

export async function BookingSelectionContext({
  searchParams,
  experienceTitle,
  canonicalExperienceId,
}: BookingSelectionContextProps) {
  const query = await searchParams;
  const requestedChefId = singleValue(query.chefId);
  const chef = /^[a-z0-9-]{1,80}$/.test(requestedChefId)
    ? await findChefById(requestedChefId)
    : undefined;
  const requestedMarketId = singleValue(query.market);
  const chefEligibleForExperience =
    chef?.experienceIds.includes(canonicalExperienceId) === true;
  const verifiedChef =
    chef && chefEligibleForExperience ? chef : undefined;
  const selectedMarket = verifiedChef?.serviceMarkets.find(
    (market) =>
      market.id === requestedMarketId &&
      (market.verificationStatus === "verified" || verifiedChef.developmentOnly),
  );
  const requestedPath = singleValue(query.discoveryPath);
  const discoveryPath =
    requestedPath === "marketplace" || requestedPath === "concierge"
      ? requestedPath
      : undefined;

  if (!verifiedChef && !discoveryPath && !requestedChefId) {
    return null;
  }

  return (
    <>
      {verifiedChef || discoveryPath ? (
        <section
          className="booking-selection-context"
          aria-labelledby="booking-selection-title"
        >
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            Carried Forward
          </p>
          <h2 id="booking-selection-title">Your Planning Context</h2>
          <dl>
            <div>
              <dt>Experience</dt>
              <dd>{experienceTitle}</dd>
            </div>
            {verifiedChef ? (
              <div>
                <dt>Chef Profile</dt>
                <dd>
                  {verifiedChef.name}
                  {verifiedChef.developmentOnly
                    ? " — Development Only; Not A Cheffin Professional"
                    : ""}
                </dd>
              </div>
            ) : null}
            {discoveryPath ? (
              <div>
                <dt>Discovery Path</dt>
                <dd>
                  {discoveryPath === "marketplace"
                    ? "Explore Our Chefs"
                    : "Concierge-Assisted Discovery"}
                </dd>
              </div>
            ) : null}
            {selectedMarket ? (
              <div>
                <dt>Selected Market</dt>
                <dd>
                  {selectedMarket.name}
                  {selectedMarket.verificationStatus !== "verified"
                    ? " — Development Example Only"
                    : ""}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>
      ) : null}
      {requestedChefId && !verifiedChef ? (
        <p className="booking-context-notice" role="status">
          The chef selection could not be verified for this experience and was
          not carried forward.
          Your selected experience remains available to review.
        </p>
      ) : null}
    </>
  );
}
