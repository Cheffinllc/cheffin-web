import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { experienceDefinitions, getExperienceById } from "../../experience-config";
import {
  chefProfilePath,
  getChefDiscoveryOptions,
  listChefs,
  type ChefFilters,
} from "../../chef-data";
import { ArrowIcon, Button } from "../../site-components";
import { siteConfig } from "../../site-config";

type ChefDirectoryProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function singleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

async function FilteredChefDirectory({ searchParams }: ChefDirectoryProps) {
  const [query, options] = await Promise.all([
    searchParams,
    getChefDiscoveryOptions(),
  ]);
  const requestedMarket = singleValue(query.market);
  const draftId = singleValue(query.draftId);
  const requestedSpecialty = singleValue(query.specialty);
  const requestedExperience = getExperienceById(
    singleValue(query.experience),
  );
  const filters: ChefFilters = {
    name: singleValue(query.q) || undefined,
    marketId: options.markets.some((market) => market.id === requestedMarket)
      ? requestedMarket
      : undefined,
    specialty: options.specialties.find(
      (specialty) =>
        specialty.toLocaleLowerCase() ===
        requestedSpecialty.toLocaleLowerCase(),
    ),
    experienceId: requestedExperience?.id,
  };
  const chefs = await listChefs(filters);
  const selectedMarket = filters.marketId ?? "";
  const selectedSpecialty = filters.specialty ?? "";
  const selectedExperience = filters.experienceId ?? "";

  return (
    <>
      <form
        className="chef-filter-panel"
        action="/our-chefs/discover"
        method="get"
        aria-label="Filter chef profiles"
      >
        <div className="chef-filter-grid">
          <div className="chef-filter-field">
            <label htmlFor="chef-name-filter">Chef Name</label>
            <input
              id="chef-name-filter"
              type="search"
              name="q"
              maxLength={100}
              defaultValue={singleValue(query.q)}
              placeholder="Search by name"
            />
          </div>
          <div className="chef-filter-field">
            <label htmlFor="chef-market-filter">Location Or Market</label>
            <select
              id="chef-market-filter"
              name="market"
              defaultValue={selectedMarket}
              disabled={options.markets.length === 0}
            >
              <option value="">
                {options.markets.length
                  ? "All Markets"
                  : "No Published Markets"}
              </option>
              {options.markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
          </div>
          <div className="chef-filter-field">
            <label htmlFor="chef-specialty-filter">Culinary Specialty</label>
            <select
              id="chef-specialty-filter"
              name="specialty"
              defaultValue={selectedSpecialty}
              disabled={options.specialties.length === 0}
            >
              <option value="">
                {options.specialties.length
                  ? "All Specialties"
                  : "No Published Specialties"}
              </option>
              {options.specialties.map((specialty) => (
                <option key={specialty} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>
          </div>
          <div className="chef-filter-field">
            <label htmlFor="chef-experience-filter">Experience Type</label>
            <select
              id="chef-experience-filter"
              name="experience"
              defaultValue={selectedExperience}
            >
              <option value="">All Experience Types</option>
              {experienceDefinitions.map((experience) => (
                <option key={experience.id} value={experience.id}>
                  {experience.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="chef-filter-actions">
          <button className="button button-dark" type="submit">
            Apply Filters <ArrowIcon />
          </button>
          <Link
            className="chef-filter-clear"
            href="/our-chefs/discover#chef-results"
          >
            Clear Filters
          </Link>
        </div>
      </form>

      <section id="chef-results" aria-labelledby="chef-results-title">
        <h2 className="chef-results-heading" id="chef-results-title">
          A More Personal Discovery
        </h2>
        {chefs.length ? (
          <>
            {chefs.every((chef) => chef.developmentOnly) ? (
              <p className="chef-development-label">
                Development Preview — Not Cheffin Professionals
              </p>
            ) : null}
            <div className="chef-directory-grid">
              {chefs.map((chef) => {
                const market = chef.serviceMarkets.find(
                  (candidate) => candidate.id === selectedMarket,
                );

                return (
                  <article className="chef-directory-card" key={chef.id}>
                    <Link
                      className="chef-directory-card-link"
                      href={chefProfilePath(chef.id, market?.id, draftId || undefined)}
                    >
                      <div className="chef-directory-portrait">
                        {chef.portrait ? (
                          <Image
                            src={chef.portrait.src}
                            alt={chef.portrait.alt}
                            width={chef.portrait.width}
                            height={chef.portrait.height}
                            sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
                            loading="lazy"
                          />
                        ) : (
                          <span>
                            {chef.developmentOnly
                              ? "Development Profile — No Chef Portrait"
                              : "Portrait Not Supplied"}
                          </span>
                        )}
                      </div>
                      <div className="chef-directory-card-copy">
                        {chef.developmentOnly ? (
                          <span className="chef-development-label">
                            Development Only
                          </span>
                        ) : null}
                        <h3 className="chef-directory-card-title">
                          {chef.name}
                        </h3>
                        {chef.introduction ? <p>{chef.introduction}</p> : null}
                        {chef.developmentOnly ? (
                          <ul className="chef-market-list">
                            <li>Development Example Market</li>
                          </ul>
                        ) : market ? (
                          <ul className="chef-market-list">
                            <li>{market.name}</li>
                          </ul>
                        ) : null}
                        <span className="text-link">
                          View Profile <span aria-hidden="true">↗</span>
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="chef-empty-state">
            <h2>
              {options.markets.length || options.specialties.length
                ? "No Profiles Match Those Filters"
                : "Chef Discovery Is Being Prepared"}
            </h2>
            <p>
              {options.markets.length || options.specialties.length
                ? "Try adjusting your search, or let Cheffin help you explore a chef for your occasion."
                : "There are no published chef profiles available to browse yet. Our directory will only show professionals when verified profile information is ready."}
            </p>
            <Button href="/our-chefs/concierge">
              {siteConfig.labels.findMyChef} <ArrowIcon />
            </Button>
          </div>
        )}
      </section>
    </>
  );
}

export function ChefDirectory({ searchParams }: ChefDirectoryProps) {
  return (
    <Suspense
      fallback={
        <p className="chef-directory-loading" role="status" aria-live="polite">
          Preparing the chef directory…
        </p>
      }
    >
      <FilteredChefDirectory searchParams={searchParams} />
    </Suspense>
  );
}
