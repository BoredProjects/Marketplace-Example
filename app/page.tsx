"use client";

import { useState } from "react";
import LoginForm from "./Loginform";
import { useRoutes } from "./router";

// Demo credentials, pre-filled so visitors can sign in with one click.
const DEMO_USERNAME = "User";
const DEMO_PASSWORD = "User";
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://marketplace-production-7e33.up.railway.app";

export default function Page() {
  const [username, setUsername] = useState(DEMO_USERNAME);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { goToForgotPassword, goToCreateAccount, goToDashboard } = useRoutes();

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/attemptLogin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }
      goToDashboard();
    } catch (err) {
      setError("Could not reach the server. Please try again.");
      console.error("Login request failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginForm
      username={username}
      password={password}
      loading={loading}
      showPassword={showPassword}
      error={error}
      onUsernameChange={setUsername}
      onPasswordChange={setPassword}
      onToggleShowPassword={() => setShowPassword((prev) => !prev)}
      onSubmit={handleSubmit}
      onForgotPassword={goToForgotPassword}
      onCreateAccount={goToCreateAccount}
    />
  );
}