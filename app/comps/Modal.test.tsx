import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Modal from "./Modal";
import { clickable } from "./clickable";

function Host() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && <Modal label="Test" onClose={() => setOpen(false)}><p>Body</p></Modal>}
    </>
  );
}

async function openModal() {
  render(<Host />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Open" }));
  return { user, dialog: screen.getByRole("dialog", { name: "Test" }) };
}

describe("Modal", () => {
  it("takes focus and stops the page scrolling, then undoes both on close", async () => {
    const { user, dialog } = await openModal();
    expect(dialog).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes from the ✕ button", async () => {
    const { user } = await openModal();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes on a backdrop click but not a click inside", async () => {
    const { user, dialog } = await openModal();
    await user.click(screen.getByText("Body"));
    expect(dialog).toBeInTheDocument();
    await user.click(dialog.parentElement!);
    expect(dialog).not.toBeInTheDocument();
  });
});

describe("clickable", () => {
  it("activates by click, Enter and Space", async () => {
    const onActivate = vi.fn();
    render(<div {...clickable(onActivate)}>Row</div>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Row" }));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.keyboard("a");
    expect(onActivate).toHaveBeenCalledTimes(3);
  });

  it("ignores keys pressed on something inside it", async () => {
    const onActivate = vi.fn();
    render(<div {...clickable(onActivate)}><input aria-label="Inner" /></div>);
    screen.getByLabelText("Inner").focus();
    await userEvent.setup().keyboard("{Enter}");
    expect(onActivate).not.toHaveBeenCalled();
  });
});
