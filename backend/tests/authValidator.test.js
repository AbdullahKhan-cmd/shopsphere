
import { describe, it, expect } from "vitest";

import {
  registerSchema,
  loginSchema,
} from "../src/validators/authValidator.js";

describe("Authentication Validation Tests", () => {
  it("should accept valid registration data", () => {
    const result = registerSchema.safeParse({
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      password: "StrongPass123",
    });

    expect(result.success).toBe(true);
  });

  it("should reject invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Abdullah",
      email: "invalid-email",
      password: "StrongPass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject short passwords", () => {
    const result = registerSchema.safeParse({
      name: "Abdullah",
      email: "abdullah@example.com",
      password: "123",
    });

    expect(result.success).toBe(false);
  });

  it("should accept valid login data", () => {
    const result = loginSchema.safeParse({
      email: "abdullah@example.com",
      password: "StrongPass123",
    });

    expect(result.success).toBe(true);
  });
});
