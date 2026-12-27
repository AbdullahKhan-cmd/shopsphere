
import { describe, it, expect } from "vitest";

import {
  createProductSchema,
} from "../src/validators/productvalidator.js";

describe("Product Validation Tests", () => {
  it("should accept valid product data", () => {
    const result = createProductSchema.safeParse({
      name: "Samsung Galaxy S25",
      slug: "samsung-galaxy-s25",
      description: "Latest Samsung flagship smartphone",
      brand: "Samsung",
      category: "507f1f77bcf86cd799439011",
      price: 250000,
      stock: 10,
    });

    expect(result.success).toBe(true);
  });

  it("should reject negative price", () => {
    const result = createProductSchema.safeParse({
      name: "Samsung Galaxy S25",
      slug: "samsung-galaxy-s25",
      description: "Latest Samsung flagship smartphone",
      category: "507f1f77bcf86cd799439011",
      price: -100,
      stock: 10,
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid category ID", () => {
    const result = createProductSchema.safeParse({
      name: "Samsung Galaxy S25",
      slug: "samsung-galaxy-s25",
      description: "Latest Samsung flagship smartphone",
      category: "invalid-category",
      price: 250000,
      stock: 10,
    });

    expect(result.success).toBe(false);
  });
});
