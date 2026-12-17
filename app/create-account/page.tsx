import Link from "next/link";
import "../stylesheets/LoginPage.css";

export default function CreateAccount() {
  return (
    <div className="login-root">
      <div className="login-blob login-blob--1" />
      <div className="login-blob login-blob--2" />

      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand__logo">✦</div>
          <span className="login-brand__name">YOUR MARKET</span>
        </div>

        <div className="login-header">
          <h1 className="login-header__title">Sign-ups are off</h1>
          <p className="login-header__subtitle">
            This is a demo, so new accounts can&apos;t be created. Use the guest account instead.
          </p>
        </div>

        <dl className="login-modal__details">
          <div className="login-modal__row">
            <dt>Username</dt>
            <dd>User</dd>
          </div>
          <div className="login-modal__row">
            <dt>Password</dt>
            <dd>User</dd>
          </div>
        </dl>

        <Link href="/" className="login-submit-btn login-submit-btn--link">
          Back to sign in →
        </Link>
      </div>
    </div>
  );
}
