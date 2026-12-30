// Demo credentials, pre-filled on the login page so visitors can sign in with one click.
export const DEMO_USERNAME = "User";
export const DEMO_PASSWORD = "User";

/** Sign in and receive the session cookie. Returns an error message, or null on success. */
export async function signIn(username: string, password: string): Promise<string | null> {
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await response.json();
    return response.ok ? null : data.error || "Login failed. Please try again.";
  } catch (err) {
    console.error("Login request failed:", err);
    return "Could not reach the server. Please try again.";
  }
}
