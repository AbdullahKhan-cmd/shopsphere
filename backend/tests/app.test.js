
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("ShopSphere API", () => {
  it("should return successful health check", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "ShopSphere API is running!"
    );
    expect(response.body.timestamp).toBeDefined();
  });
});
