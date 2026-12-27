import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

const { mockUser, mockOrder } = vi.hoisted(() => ({
  mockUser: {
    findById: vi.fn(),
  },
  mockOrder: {
    find: vi.fn(),
  },
}));

vi.mock("../src/models/User.js", () => ({
  default: mockUser,
}));

vi.mock("../src/models/order.js", () => ({
  default: mockOrder,
}));

import app from "../src/app.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Authentication Middleware Tests", () => {

  it("should reject request without token", async () => {
    const response = await request(app)
      .get("/api/orders/my-orders");

    expect(response.status).toBe(401);
  });

  it("should reject invalid token", async () => {
    const response = await request(app)
      .get("/api/orders/my-orders")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should allow valid authenticated user", async () => {
    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET
    );

    mockUser.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      role: "customer",
      isActive: true,
    });

    mockOrder.find.mockReturnValue({
      populate: vi.fn().mockReturnValue({
        sort: vi.fn().mockResolvedValue([]),
      }),
    });

    const response = await request(app)
      .get("/api/orders/my-orders")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.orders).toEqual([]);
  });
  it("should reject customer from admin-only orders route", async () => {
  const token = jwt.sign(
    { id: "507f1f77bcf86cd799439011" },
    process.env.JWT_SECRET
  );

  mockUser.findById.mockResolvedValue({
    _id: "507f1f77bcf86cd799439011",
    name: "Test Customer",
    email: "customer@example.com",
    role: "customer",
    isActive: true,
  });

  const response = await request(app)
    .get("/api/orders")
    .set("Authorization", `Bearer ${token}`);

  expect(response.status).toBe(403);
  });

});