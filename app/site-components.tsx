import type { ComponentPropsWithoutRef, ReactNode } from "react";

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
  title: string;
  description: string;
  artwork: "dining" | "meal-prep" | "celebrations" | "culinary";
};

export function ExperienceCard({
  title,
  description,
  artwork,
}: ExperienceCardProps) {
  return (
    <article className="experience-card">
      <div className={`experience-art experience-art--${artwork}`} aria-hidden="true">
        <span className="art-vessel" />
        <span className="art-detail" />
        <span className="art-line" />
      </div>
      <div className="experience-card-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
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
