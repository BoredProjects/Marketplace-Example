"use client";

import { useState } from "react";
import "./stylesheets/LoginPage.css";

interface LoginFormProps {
  username: string;
  password: string;
  loading: boolean;
  showPassword: boolean;
  error: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onSubmit: () => void;
  onCreateAccount: () => void;
}

export default function LoginForm({
  username,
  password,
  loading,
  showPassword,
  error,
  onUsernameChange,
  onPasswordChange,
  onToggleShowPassword,
  onSubmit,
  onCreateAccount,
}: LoginFormProps) {
  const [showGuestLogin, setShowGuestLogin] = useState(false);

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
          <h1 className="login-header__title">Welcome back</h1>
          <p className="login-header__subtitle">Sign in to continue</p>
        </div>

        <div className="login-form" id="login-form">
          {error && <p className="login-error">{error}</p>}

          <div className="login-field">
            <label className="login-label">Username</label>
            <input
              className="login-input"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="login-field">
            <div className="login-label-row">
              <label className="login-label">Password</label>
              <button className="login-forgot-btn" onClick={() => setShowGuestLogin(true)}>
                Forgot Password / New Guest
              </button>
            </div>
            <div className="login-password-wrapper">
              <input
                className="login-input login-input--with-icon"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                autoComplete="current-password"
              />
              <button
                className="login-eye-btn"
                onClick={onToggleShowPassword}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "👁" : "👁‍🗨"}
              </button>
            </div>
          </div>

          <button
            className="login-submit-btn"
            onClick={onSubmit}
            disabled={loading || !username || !password}
          >
            {loading ? <span className="login-spinner" /> : "Sign in →"}
          </button>
        </div>

        <p className="login-footer">
          Don&apos;t have an account?{" "}
          <button className="login-signup-link" onClick={onCreateAccount}>
            Create one
          </button>
        </p>
      </div>

      {showGuestLogin && (
        <div
          className="login-modal-overlay"
          onClick={() => setShowGuestLogin(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowGuestLogin(false);
          }}
        >
          <div
            className="login-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="login-modal__title" id="login-modal-title">
              Guest login
            </h2>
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
            <button
              className="login-submit-btn"
              onClick={() => setShowGuestLogin(false)}
              autoFocus
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}