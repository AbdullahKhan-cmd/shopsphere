
import { describe, it, expect } from "vitest";

import {
  createReviewSchema,
} from "../src/validators/reviewValidator.js";

describe("Review Validation Tests", () => {
  it("should accept valid review data", () => {
    const result = createReviewSchema.safeParse({
      rating: 5,
      comment: "Excellent product and quality",
    });

    expect(result.success).toBe(true);
  });

  it("should reject rating above 5", () => {
    const result = createReviewSchema.safeParse({
      rating: 6,
      comment: "Excellent product",
    });

    expect(result.success).toBe(false);
  });

  it("should reject rating below 1", () => {
    const result = createReviewSchema.safeParse({
      rating: 0,
      comment: "Excellent product",
    });

    expect(result.success).toBe(false);
  });

  it("should reject short comments", () => {
    const result = createReviewSchema.safeParse({
      rating: 4,
      comment: "Bad",
    });

    expect(result.success).toBe(false);
  });
});
