import Image from "next/image";
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
  bookingPath,
  experiencePath,
  type ExperienceId,
} from "./experience-config";
import { siteConfig } from "./site-config";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

export function Container({ children, className = "" }: ContainerProps) {
  return <div className={`container ${className}`.trim()}>{children}</div>;
}

type ButtonProps = Omit<ComponentPropsWithoutRef<"a">, "className"> & {
  children: ReactNode;
  className?: string;
  variant?: "dark" | "light" | "outline";
};

export function Button({
  children,
  className = "",
  variant = "dark",
  ...props
}: ButtonProps) {
  return (
    <a
      className={`button button-${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </a>
  );
}

export function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="button-arrow"
      fill="none"
      viewBox="0 0 20 20"
    >
      <path
        d="M3.75 10h12.5m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
  id: string;
  align?: "left" | "center";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div className={`section-heading section-heading--${align}`}>
      <p className="eyebrow">
        <span className="eyebrow-line" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

type ExperienceCardProps = {
  experienceId: ExperienceId;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition: string;
  imageSizes?: string;
  showLinkLabel?: boolean;
};

export function ExperienceCard({
  experienceId,
  title,
  description,
  imageSrc,
  imageAlt,
  imagePosition,
  imageSizes = "(max-width: 420px) calc(100vw - 2.5rem), (max-width: 1020px) calc(50vw - 2rem), (max-width: 1467px) calc(25vw - 3rem), 320px",
  showLinkLabel = false,
}: ExperienceCardProps) {
  return (
    <article className="experience-card">
      <Link
        className="experience-card-link"
        href={experiencePath(experienceId)}
      >
        <div className="experience-image-wrap">
          <Image
            className="experience-image"
            src={imageSrc}
            alt={imageAlt}
            fill
            loading="lazy"
            sizes={imageSizes}
            style={{ objectPosition: imagePosition }}
          />
        </div>
        <div className="experience-card-copy">
          <h3>{title}</h3>
          <p>{description}</p>
          {showLinkLabel ? (
            <span className="text-link experience-card-cta">
              {siteConfig.labels.exploreExperience}
              <span aria-hidden="true">↗</span>
            </span>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

type BookingCTAProps = {
  experienceId: ExperienceId;
  className?: string;
  variant?: "dark" | "light";
};

export function BookingCTA({
  experienceId,
  className = "",
  variant = "dark",
}: BookingCTAProps) {
  return (
    <Link
      className={`button button-${variant} ${className}`.trim()}
      href={bookingPath(experienceId)}
    >
      {siteConfig.labels.bookExperience}
      <ArrowIcon />
    </Link>
  );
}

type StepCardProps = {
  number: string;
  title: string;
  description: string;
};

export function StepCard({ number, title, description }: StepCardProps) {
  return (
    <article className="step-card">
      <span className="step-card-number">{number}</span>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

type AppDeviceFrameProps = {
  label: string;
  className?: string;
  imageSrc?: string;
  imageAlt?: string;
  children?: ReactNode;
};

export function AppDeviceFrame({
  label,
  className = "",
  imageSrc,
  imageAlt = "",
  children,
}: AppDeviceFrameProps) {
  return (
    <div className={`app-device ${className}`.trim()}>
      <div className="app-device-screen" role="img" aria-label={label}>
        {imageSrc ? (
          <Image
            className="app-device-screenshot"
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 460px) 48vw, 220px"
          />
        ) : (
          children
        )}
      </div>
      <span className="app-device-island" aria-hidden="true" />
    </div>
  );
}
