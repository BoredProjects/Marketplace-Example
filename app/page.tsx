"use client";

import { useState } from "react";
import LoginForm from "./Loginform";
import { useRoutes } from "./router";
import { DEMO_PASSWORD, DEMO_USERNAME, signIn } from "./lib/signIn";

export default function Page() {
  const [username, setUsername] = useState(DEMO_USERNAME);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { goToCreateAccount, goToDashboard } = useRoutes();

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    const problem = await signIn(username, password);
    if (problem) setError(problem);
    else goToDashboard();
    setLoading(false);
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
      onCreateAccount={goToCreateAccount}
    />
  );
}