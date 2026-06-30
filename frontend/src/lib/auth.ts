export type AuthState =
  | { status: "signed-out" }
  | { status: "signed-in"; username: string; userId: string };

const VALID_USERNAME = "user";
const VALID_PASSWORD = "password";

// Local validator — used for fast feedback before the API call.
export function signIn(
  username: string,
  password: string
): { ok: true; username: string } | { ok: false; error: string } {
  if (username === VALID_USERNAME && password === VALID_PASSWORD) {
    return { ok: true, username };
  }
  return { ok: false, error: "Invalid username or password." };
}

export function signOut(): AuthState {
  return { status: "signed-out" };
}
