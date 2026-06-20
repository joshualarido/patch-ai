import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SignInForm } from "./sign-in-form";

const signIn = vi.fn(async () => ({
  error: "Unable to sign in with those credentials.",
}));

describe("SignInForm", () => {
  it("submits email and password and displays a generic error", async () => {
    const user = userEvent.setup();
    render(<SignInForm action={signIn} />);

    await user.type(
      screen.getByRole("textbox", { name: "Email" }),
      "joshua@example.com",
    );
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText("Unable to sign in with those credentials."),
    ).toBeInTheDocument();
  });
});
