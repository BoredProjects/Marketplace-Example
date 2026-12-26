import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentUrl } from "../tests/navigation";
import LoginPage from "./page";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

const setup = () => {
  render(<LoginPage />);
  return userEvent.setup();
};
const signIn = () => screen.getByRole("button", { name: /sign in/i });

describe("login page", () => {
  it("signs in with the pre-filled demo account and opens the shop", async () => {
    fetchMock.mockResolvedValue(Response.json({ message: "Login successful." }));
    const user = setup();
    await user.click(signIn());

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/attemptLogin$/);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(init!.body as string)).toEqual({ username: "User", password: "User" });
    expect(currentUrl()).toBe("/dashboard");
  });

  it("sends what was typed, shows the server's error and stays put", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "Invalid username or password." }, { status: 401 }));
    const user = setup();
    await user.clear(screen.getByLabelText("Username"));
    await user.type(screen.getByLabelText("Username"), "someone");
    await user.click(signIn());

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid username or password.");
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string).username).toBe("someone");
    expect(currentUrl()).toBe("/");
    expect(signIn()).toBeEnabled();
  });

  it("explains when the server can't be reached, and clears the error on retry", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const user = setup();
    await user.click(signIn());
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not reach the server");

    fetchMock.mockResolvedValueOnce(Response.json({}));
    await user.click(signIn());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(currentUrl()).toBe("/dashboard");
  });

  it("can't be submitted twice while a request is in flight", async () => {
    let respond!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise((resolve) => { respond = resolve; }));
    const user = setup();
    const button = signIn();
    await user.click(button);
    expect(button).toBeDisabled();
    await user.click(button);
    expect(fetchMock).toHaveBeenCalledOnce();

    respond(Response.json({}));
    await vi.waitFor(() => expect(button).toBeEnabled());
  });

  it("needs both a username and a password", async () => {
    const user = setup();
    await user.clear(screen.getByLabelText("Password"));
    expect(signIn()).toBeDisabled();
  });

  it("shows and hides the password", async () => {
    const user = setup();
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });

  it("opens the guest login details and closes them with Escape", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /new guest/i }));
    expect(screen.getByRole("dialog", { name: "Guest login" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("links to the create account page", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Create one" }));
    expect(currentUrl()).toBe("/create-account");
  });
});
