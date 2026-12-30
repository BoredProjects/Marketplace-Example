"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTour, TourPage } from "../Tourcontext";
import { DEMO_PASSWORD, DEMO_USERNAME, signIn } from "../lib/signIn";
import "../stylesheets/Touroverlay.css";

interface Rect { top: number; left: number; width: number; height: number; }
const EMPTY: Rect = { top: 0, left: 0, width: 0, height: 0 };

function getRect(id: string): Rect {
  const el = document.getElementById(id);
  if (!el) return EMPTY;
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, left: r.left + window.scrollX, width: r.width, height: r.height };
}

const PAGE_PATHS: Record<TourPage, string> = {
  "login": "/",
  "dashboard": "/dashboard",
  "admin-dashboard": "/admin?tab=inventory",
  "admin-vendors": "/admin?tab=vendors",
  "admin-orders": "/admin?tab=orders",
};

export default function TourOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const { active, currentStep, stepIndex, totalSteps, nextStep, prevStep, endTour } = useTour();
  const [rect, setRect] = useState<Rect>(EMPTY);
  const PAD = 6;

  const navigate = useCallback(async (page: TourPage) => {
    const target = PAGE_PATHS[page];
    const current = window.location.pathname + window.location.search;
    // "/admin" with no tab is the inventory tab.
    const same = current === target || (current === "/admin" && page === "admin-dashboard");
    if (same) return;
    // The pages after the login page need a session, so the tour signs in with the demo account.
    if (window.location.pathname === "/" && (await signIn(DEMO_USERNAME, DEMO_PASSWORD))) {
      endTour();
      return;
    }
    router.push(target, { scroll: false });
  }, [router, endTour]);

  const measure = useCallback(() => {
    if (!currentStep?.elementId) { setRect(EMPTY); return; }
    setRect(getRect(currentStep.elementId));
  }, [currentStep]);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(measure, 150);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure); };
    // pathname: measure again once a page change has finished.
  }, [active, measure, stepIndex, pathname]);

  if (!active || !currentStep) return null;

  const isCenter = !currentStep.elementId || currentStep.placement === "center";
  const isFirst  = stepIndex === 0;
  const isLast   = stepIndex === totalSteps - 1;

  // Tooltip position
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  // Narrow the tooltip on small phones so it never runs off screen.
  const TW = Math.min(280, vw - 24);
  const tipWidth = TW;
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  let tipTop = scrollY + vh / 2 - 120;
  let tipLeft = vw / 2 - TW / 2;
  let arrowPos: null | "top" | "bottom" | "left" | "right" = null;

  if (!isCenter && rect.width > 0) {
    const p = currentStep.placement;
    if (p.startsWith("bottom")) {
      tipTop  = rect.top + rect.height + 14;
      tipLeft = p === "bottom-left" ? rect.left + rect.width - TW : p === "bottom-right" ? rect.left : rect.left + rect.width / 2 - TW / 2;
      arrowPos = "top";
    } else if (p.startsWith("top")) {
      tipTop  = rect.top - 180 - 14;
      tipLeft = rect.left + rect.width / 2 - TW / 2;
      arrowPos = "bottom";
    } else if (p === "left") {
      tipTop  = rect.top;
      tipLeft = rect.left - TW - 14;
      arrowPos = "right";
    } else {
      tipTop  = rect.top;
      tipLeft = rect.left + rect.width + 14;
      arrowPos = "left";
    }
    tipLeft = Math.max(12, Math.min(tipLeft, vw - TW - 12));
  }

  return (
    <div className="tour-root">
      <div className="tour-backdrop" onClick={endTour} />

      {!isCenter && rect.width > 0 && (
        <div className="tour-spotlight" style={{ top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }} />
      )}

      <div className="tour-tooltip" role="dialog" aria-label={currentStep.title} style={{ top: tipTop, left: tipLeft, width: tipWidth }} onClick={(e) => e.stopPropagation()}>
        {arrowPos === "top"    && <div className="tour-arrow tour-arrow--top" />}
        {arrowPos === "bottom" && <div className="tour-arrow tour-arrow--bottom" />}
        {arrowPos === "left"   && <div className="tour-arrow tour-arrow--left" />}
        {arrowPos === "right"  && <div className="tour-arrow tour-arrow--right" />}

        <div className="tour-tooltip__header">
          <span className="tour-tooltip__step">{stepIndex + 1} / {totalSteps}</span>
          <button type="button" className="tour-tooltip__close" onClick={endTour} aria-label="End tour">✕</button>
        </div>

        <p className="tour-tooltip__title">{currentStep.title}</p>
        <p className="tour-tooltip__desc">{currentStep.desc}</p>

        <div className="tour-tooltip__footer">
          <div className="tour-dots">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span key={i} className={`tour-dot ${i === stepIndex ? "tour-dot--active" : i < stepIndex ? "tour-dot--done" : ""}`} />
            ))}
          </div>
          <div className="tour-tooltip__actions">
            {!isFirst && <button type="button" className="tour-btn tour-btn--back" onClick={() => prevStep(navigate)}>← Back</button>}
            <button type="button" className="tour-btn tour-btn--next" onClick={() => nextStep(navigate)}>
              {isLast ? "Finish" : "Next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}