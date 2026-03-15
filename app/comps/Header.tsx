"use client";

import { ReactNode } from "react";
import { useRoutes } from "../router";
import "../stylesheets/Header.css";

interface HeaderProps {
  tag?: string;
  actions?: ReactNode;
}

export default function Header({ tag, actions }: HeaderProps) {
  const { goToDashboard } = useRoutes();

  return (
    <header className="site-header" id="tour-header">
      <div className="site-header__left">
        <h1 className="site-header__title" onClick={goToDashboard}>
          Your marketplace
        </h1>
        {tag && <span className="site-header__tag">{tag}</span>}
      </div>
      {actions && (
        <div className="site-header__actions">
          {actions}
        </div>
      )}
    </header>
  );
}