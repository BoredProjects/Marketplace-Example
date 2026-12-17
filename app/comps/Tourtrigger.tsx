"use client";

import { useTour } from "../Tourcontext";
import "../stylesheets/Touroverlay.css";

export default function TourTrigger() {
  const { active, startTour } = useTour();
  if (active) return null;
  return (
    <button type="button" className="tour-trigger" onClick={startTour}>
      Click me for a tour!
    </button>
  );
}