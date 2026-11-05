"use client";

import { ReactNode } from "react";
import { useRoutes } from "../router";
import "../stylesheets/Header.css";

interface HeaderProps {
  tag?: string;
  actions?: ReactNode;
}

export default function Header({ tag, actions }: HeaderProps) {
  const { goToDashboard, goToLogin } = useRoutes();

  return (
    <header className="site-header" id="tour-header">
      <div className="site-header__left">
        <div className="site-header__brand">
          <h1 className="site-header__title" onClick={goToDashboard}>
            Your Market Place
          </h1>
          <span className="site-header__colon">:</span>
          <button type="button" className="site-header__login-link" onClick={goToLogin}>
            return to login page
          </button>
        </div>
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