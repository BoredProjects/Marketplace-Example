import { ReactNode } from "react";
import Link from "next/link";
import "../stylesheets/Header.css";

interface HeaderProps {
  tag?: string;
  actions?: ReactNode;
}

export default function Header({ tag, actions }: HeaderProps) {
  return (
    <header className="site-header" id="tour-header">
      <div className="site-header__left">
        <h1 className="site-header__heading">
          <Link href="/dashboard" className="site-header__title">
            Your marketplace
          </Link>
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
