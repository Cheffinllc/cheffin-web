"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  applicationPromotionConfig,
  isApplicationPopupExcludedPath,
} from "./app-config";

const dismissalKey = "cheffin-app-popup-dismissed-at";

export default function ApplicationPromotionPopup() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const priorFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const eligible =
      applicationPromotionConfig.popupVisible &&
      !isApplicationPopupExcludedPath(pathname);

    if (!eligible) {
      const resetTimer = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(resetTimer);
    }

    try {
      const dismissedAt = window.localStorage.getItem(dismissalKey);
      if (
        dismissedAt &&
        Date.now() - Number(dismissedAt) <
          applicationPromotionConfig.popupDismissalDurationMs
      ) {
        const dismissedTimer = window.setTimeout(() => setVisible(false), 0);
        return () => window.clearTimeout(dismissedTimer);
      }
    } catch {
      // Promotional preferences are optional and may be unavailable in privacy modes.
    }

    const timer = window.setTimeout(() => {
      priorFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setVisible(true);
    }, applicationPromotionConfig.popupDelayMs);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    closeButtonRef.current?.focus();
  }, [visible]);

  function dismiss() {
    try {
      window.localStorage.setItem(dismissalKey, String(Date.now()));
    } catch {
      // Dismissal remains valid for this session even if storage is unavailable.
    }
    setVisible(false);
    priorFocusRef.current?.focus();
  }

  useEffect(() => {
    if (!visible) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (
    !visible ||
    isApplicationPopupExcludedPath(pathname)
  ) {
    return null;
  }

  return (
    <aside
      className="app-promotion-popup"
      role="dialog"
      aria-modal="false"
      aria-labelledby="app-promotion-popup-title"
    >
      <button
        ref={closeButtonRef}
        className="app-promotion-popup-close"
        type="button"
        aria-label="Close Cheffin App promotion"
        onClick={dismiss}
      >
        ×
      </button>
      <p className="eyebrow">The Cheffin App</p>
      <h2 id="app-promotion-popup-title">Coming soon.</h2>
      <p>
        Discover the planned Cheffin App experience and keep an eye on what is
        being created.
      </p>
      <div className="app-promotion-popup-actions">
        <Link className="button button-dark" href="/app" onClick={dismiss}>
          Discover the Cheffin App
        </Link>
        <button className="app-promotion-popup-secondary" type="button" onClick={dismiss}>
          Not now
        </button>
      </div>
    </aside>
  );
}
