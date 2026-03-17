"use client";

import { useState } from "react";
import LoginForm from "./Loginform";
import { useRoutes } from "./router";

export default function Page() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { goToForgotPassword, goToCreateAccount, goToDashboard } = useRoutes();

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("https://marketplace-production-7e33.up.railway.app/api/attemptLogin", {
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