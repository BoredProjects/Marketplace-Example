"use client"

import "../stylesheets/LoginPage.css"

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
  onForgotPassword: () => void;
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
  onForgotPassword,
  onCreateAccount,
}: LoginFormProps) {
  return (
    <div className="login-root">
      {/* Decorative blobs */}
      <div className="login-blob login-blob--1" />
      <div className="login-blob login-blob--2" />

      <div className="login-card">
        {/* Brand */}
        <div className="login-brand">
          <div className="login-brand__logo">✦</div>
          <span className="login-brand__name">YOUR MARKET</span>
        </div>

        {/* Header */}
        <div className="login-header">
          <h1 className="login-header__title">Welcome back</h1>
          <p className="login-header__subtitle">Sign in to continue</p>
        </div>

        {/* Form */}
        <div className="login-form">

          {/* Error message */}
          {error && (
            <p className="login-error">{error}</p>
          )}

          {/* Username field */}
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

          {/* Password field */}
          <div className="login-field">
            <div className="login-label-row">
              <label className="login-label">Password</label>
              <button className="login-forgot-btn" onClick={onForgotPassword}>
                Forgot password?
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

          {/* Submit */}
          <button
            className="login-submit-btn"
            onClick={onSubmit}
            disabled={loading || !username || !password}
          >
            {loading ? <span className="login-spinner" /> : "Sign in →"}
          </button>
        </div>

        {/* Footer */}
        <p className="login-footer">
          Don't have an account?{" "}
          <button className="login-signup-link" onClick={onCreateAccount}>
            Create one
          </button>
        </p>
      </div>
    </div>
  );
}