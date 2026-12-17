import { KeyboardEvent } from "react";

/**
 * Props that make a non-button element (a card or list row) behave like a button:
 * focusable with Tab and activated with Enter or Space as well as a click.
 */
export function clickable(onActivate: () => void) {
  return {
    role: "button" as const,
    tabIndex: 0,
    onClick: onActivate,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate();
      }
    },
  };
}
