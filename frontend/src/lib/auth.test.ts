import { signIn, signOut } from "@/lib/auth";

describe("signIn", () => {
  it("accepts correct credentials", () => {
    const result = signIn("user", "password");
    expect(result).toEqual({ ok: true, username: "user" });
  });

  it("rejects wrong password", () => {
    const result = signIn("user", "wrong");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeTruthy();
  });

  it("rejects wrong username", () => {
    const result = signIn("admin", "password");
    expect(result.ok).toBe(false);
  });

  it("rejects empty credentials", () => {
    const result = signIn("", "");
    expect(result.ok).toBe(false);
  });
});

describe("signOut", () => {
  it("returns signed-out state", () => {
    expect(signOut()).toEqual({ status: "signed-out" });
  });
});
