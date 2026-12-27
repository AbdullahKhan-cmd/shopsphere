
import { describe, it, expect } from "vitest";

import {
  createCategorySchema,
} from "../src/validators/categoryValidator.js";

describe("Category Validation Tests", () => {
  it("should accept valid category data", () => {
    const result = createCategorySchema.safeParse({
      name: "Mobile Phones",
      slug: "mobile-phones",
      description: "Smartphones and accessories",
    });

    expect(result.success).toBe(true);
  });

  it("should reject invalid slug", () => {
    const result = createCategorySchema.safeParse({
      name: "Mobile Phones",
      slug: "Mobile Phones!",
    });

    expect(result.success).toBe(false);
  });

  it("should reject empty category name", () => {
    const result = createCategorySchema.safeParse({
      name: "",
      slug: "mobile-phones",
    });

    expect(result.success).toBe(false);
  });
});
