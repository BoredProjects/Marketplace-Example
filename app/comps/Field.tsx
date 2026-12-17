"use client";

import { ReactNode, useId } from "react";

interface FieldProps {
  label: string;
  /** Span both columns of a two-column form grid. */
  full?: boolean;
  className?: string;
  /** Receives the id to put on the input so the label is linked to it. */
  children: (id: string) => ReactNode;
}

export default function Field({ label, full, className = "form-modal__field", children }: FieldProps) {
  const id = useId();
  return (
    <div className={`${className}${full ? ` ${className}--full` : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}
