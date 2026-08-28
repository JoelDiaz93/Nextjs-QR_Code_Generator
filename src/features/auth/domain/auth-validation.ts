export type RegistrationValidationError = "INVALID_EMAIL" | "PASSWORD_TOO_SHORT" | "PASSWORD_MISMATCH";

export type RegistrationValidationInput = {
  email: string;
  password: string;
  confirmPassword: string;
};

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateRegistration(input: RegistrationValidationInput): RegistrationValidationError | null {
  if (!normalizeEmail(input.email).includes("@")) return "INVALID_EMAIL";
  if (input.password.length < 8) return "PASSWORD_TOO_SHORT";
  if (input.password !== input.confirmPassword) return "PASSWORD_MISMATCH";
  return null;
}
