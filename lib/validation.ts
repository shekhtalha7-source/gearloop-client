// lib/validation.ts
// Password rules for the sign-up page (same as the hint under the field).
// Returns an error message if the password is weak, or null if it is OK.

export function validatePassword(password: string): string | null {
  // At least 6 characters
  if (password.length < 6) {
    return "Password must be at least 6 characters";
  }

  // At least one small letter
  if (!/[a-z]/.test(password)) {
    return "Password must include a lowercase letter";
  }

  // At least one capital letter
  if (!/[A-Z]/.test(password)) {
    return "Password must include an uppercase letter";
  }

  // All rules passed
  return null;
}