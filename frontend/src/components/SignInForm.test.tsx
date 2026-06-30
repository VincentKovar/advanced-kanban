import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignInForm } from "@/components/SignInForm";

describe("SignInForm", () => {
  it("calls onSignIn with username and password on valid credentials", async () => {
    const onSignIn = vi.fn().mockResolvedValue(undefined);
    render(<SignInForm onSignIn={onSignIn} />);

    await userEvent.type(screen.getByLabelText("Username"), "user");
    await userEvent.type(screen.getByLabelText("Password"), "password");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(onSignIn).toHaveBeenCalledWith("user", "password");
  });

  it("shows error on wrong password without calling onSignIn", async () => {
    const onSignIn = vi.fn();
    render(<SignInForm onSignIn={onSignIn} />);

    await userEvent.type(screen.getByLabelText("Username"), "user");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onSignIn).not.toHaveBeenCalled();
  });

  it("shows error on wrong username without calling onSignIn", async () => {
    const onSignIn = vi.fn();
    render(<SignInForm onSignIn={onSignIn} />);

    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "password");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onSignIn).not.toHaveBeenCalled();
  });

  it("shows error when API call fails", async () => {
    const onSignIn = vi.fn().mockRejectedValue(new Error("Invalid credentials"));
    render(<SignInForm onSignIn={onSignIn} />);

    await userEvent.type(screen.getByLabelText("Username"), "user");
    await userEvent.type(screen.getByLabelText("Password"), "password");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
