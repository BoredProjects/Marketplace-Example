"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTour, TourStep, TourPage } from "../Tourcontext";
import "../stylesheets/Touroverlay.css";

interface Rect { top: number; left: number; width: number; height: number; }
const EMPTY: Rect = { top: 0, left: 0, width: 0, height: 0 };

// Shared admin tab state — lives outside React so TourOverlay can set it
// and the admin page can read it on mount
export let pendingAdminTab: string | null = null;
export function setPendingAdminTab(tab: string | null) { pendingAdminTab = tab; }

function getRect(id: string): Rect {
  const el = document.getElementById(id);
  if (!el) return EMPTY;
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, left: r.left + window.scrollX, width: r.width, height: r.height };
}

function pageToPath(page: TourPage): string {
  if (page === "login") return "/";
  if (page === "dashboard") return "/dashboard";
  return "/admin";
}

export default function TourOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const { active, currentStep, stepIndex, totalSteps, nextStep, prevStep, endTour } = useTour();
  const [rect, setRect] = useState<Rect>(EMPTY);
  const PAD = 6;
  const TW = 280;

  const navigate = useCallback((page: TourPage, adminTab?: string) => {
    const path = pageToPath(page);
    if (adminTab) setPendingAdminTab(adminTab);
    if (pathname !== path) router.push(path);
  }, [router, pathname]);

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
  }, [active, measure, stepIndex]);

  if (!active || !currentStep) return null;

  const isCenter = !currentStep.elementId || currentStep.placement === "center";
  const isFirst  = stepIndex === 0;
  const isLast   = stepIndex === totalSteps - 1;

  // Tooltip position
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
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

      <div className="tour-tooltip" style={{ top: tipTop, left: tipLeft }} onClick={(e) => e.stopPropagation()}>
        {arrowPos === "top"    && <div className="tour-arrow tour-arrow--top" />}
        {arrowPos === "bottom" && <div className="tour-arrow tour-arrow--bottom" />}
        {arrowPos === "left"   && <div className="tour-arrow tour-arrow--left" />}
        {arrowPos === "right"  && <div className="tour-arrow tour-arrow--right" />}

        <div className="tour-tooltip__header">
          <span className="tour-tooltip__step">{stepIndex + 1} / {totalSteps}</span>
          <button className="tour-tooltip__close" onClick={endTour}>✕</button>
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
            {!isFirst && <button className="tour-btn tour-btn--back" onClick={() => prevStep(navigate)}>← Back</button>}
            <button className="tour-btn tour-btn--next" onClick={() => nextStep(navigate)}>
              {isLast ? "Finish" : "Next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}