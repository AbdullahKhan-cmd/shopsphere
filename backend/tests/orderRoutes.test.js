import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

const { mockUser, mockCart, mockProduct, mockOrder } = vi.hoisted(() => ({
  mockUser: {
    findById: vi.fn(),
  },
  mockCart: {
    findOne: vi.fn(),
  },
  mockProduct: {
    findOne: vi.fn(),
    updateOne: vi.fn(),
  },
  mockOrder: {
    create: vi.fn(),
  },
}));

vi.mock("../src/models/User.js", () => ({
  default: mockUser,
}));

vi.mock("../src/models/cart.js", () => ({
  default: mockCart,
}));

vi.mock("../src/models/product.js", () => ({
  default: mockProduct,
}));

vi.mock("../src/models/order.js", () => ({
  default: mockOrder,
}));

vi.mock("mongoose", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    default: {
      ...actual.default,
      startSession: vi.fn(),
    },
  };
});

import mongoose from "mongoose";
import app from "../src/app.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Order Creation API Tests", () => {
  it("should reject order without authentication", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({});

    expect(response.status).toBe(401);
  });

  it("should reject invalid shipping address", async () => {
    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET
    );

    mockUser.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      role: "customer",
      isActive: true,
    });

    const response = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({
        shippingAddress: {},
        paymentMethod: "COD",
      });

    expect(response.status).toBe(400);
  });

  it("should reject Card payment because gateway is unavailable", async () => {
    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET
    );

    mockUser.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      role: "customer",
      isActive: true,
    });

    const response = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({
        shippingAddress: {
          fullName: "Abdullah Khan",
          phone: "03001234567",
          address: "House 123 Gulshan",
          city: "Karachi",
          postalCode: "75300",
        },
        paymentMethod: "Card",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Card payments are not available yet"
    );
  });
  it("should reject order when cart is empty", async () => {
  const token = jwt.sign(
    { id: "507f1f77bcf86cd799439011" },
    process.env.JWT_SECRET
  );

  const session = {
    withTransaction: vi.fn(async (callback) => callback()),
    endSession: vi.fn(),
  };

  mongoose.startSession.mockResolvedValue(session);

  mockUser.findById.mockResolvedValue({
    _id: "507f1f77bcf86cd799439011",
    role: "customer",
    isActive: true,
  });

  mockCart.findOne.mockReturnValue({
    session: vi.fn().mockResolvedValue(null),
  });

  const response = await request(app)
    .post("/api/orders")
    .set("Authorization", `Bearer ${token}`)
    .send({
      shippingAddress: {
        fullName: "Abdullah Khan",
        phone: "03001234567",
        address: "House 123 Gulshan",
        city: "Karachi",
        postalCode: "75300",
      },
      paymentMethod: "COD",
    });

  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Your cart is empty");
  expect(session.endSession).toHaveBeenCalled();
  });
  it("should successfully create an order and clear cart", async () => {
  const token = jwt.sign(
    { id: "507f1f77bcf86cd799439011" },
    process.env.JWT_SECRET
  );

  const session = {
    withTransaction: vi.fn(async (callback) => callback()),
    endSession: vi.fn(),
  };

  const cart = {
    items: [
      {
        product: "507f1f77bcf86cd799439022",
        quantity: 2,
      },
    ],
    save: vi.fn().mockResolvedValue(true),
  };

  const order = {
    _id: "507f1f77bcf86cd799439033",
    totalPrice: 2000,
  };

  mongoose.startSession.mockResolvedValue(session);

  mockUser.findById.mockResolvedValue({
    _id: "507f1f77bcf86cd799439011",
    role: "customer",
    isActive: true,
  });

  mockCart.findOne.mockReturnValue({
    session: vi.fn().mockResolvedValue(cart),
  });

  mockProduct.findOne.mockReturnValue({
    session: vi.fn().mockResolvedValue({
      _id: "507f1f77bcf86cd799439022",
      name: "Test Product",
      price: 1000,
      discountPrice: null,
      stock: 10,
      images: [],
      isActive: true,
    }),
  });

  mockProduct.updateOne.mockResolvedValue({
    modifiedCount: 1,
  });

  mockOrder.create.mockResolvedValue([order]);

  const response = await request(app)
    .post("/api/orders")
    .set("Authorization", `Bearer ${token}`)
    .send({
      shippingAddress: {
        fullName: "Abdullah Khan",
        phone: "03001234567",
        address: "House 123 Gulshan",
        city: "Karachi",
        postalCode: "75300",
      },
      paymentMethod: "COD",
    });

  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);
  expect(mockProduct.updateOne).toHaveBeenCalled();
  expect(mockOrder.create).toHaveBeenCalled();
  expect(cart.items).toHaveLength(0);
  expect(cart.save).toHaveBeenCalled();
  expect(session.endSession).toHaveBeenCalled();
  });
  it("should reject order when stock is insufficient", async () => {
  const token = jwt.sign(
    { id: "507f1f77bcf86cd799439011" },
    process.env.JWT_SECRET
  );

  const session = {
    withTransaction: vi.fn(async (callback) => callback()),
    endSession: vi.fn(),
  };

  const cart = {
    items: [
      {
        product: "507f1f77bcf86cd799439022",
        quantity: 3,
      },
    ],
  };

  mongoose.startSession.mockResolvedValue(session);

  mockUser.findById.mockResolvedValue({
    _id: "507f1f77bcf86cd799439011",
    role: "customer",
    isActive: true,
  });

  mockCart.findOne.mockReturnValue({
    session: vi.fn().mockResolvedValue(cart),
  });

  mockProduct.findOne.mockReturnValue({
    session: vi.fn().mockResolvedValue({
      _id: "507f1f77bcf86cd799439022",
      name: "Test Product",
      price: 1000,
      discountPrice: null,
      stock: 1,
      images: [],
      isActive: true,
    }),
  });

  const response = await request(app)
    .post("/api/orders")
    .set("Authorization", `Bearer ${token}`)
    .send({
      shippingAddress: {
        fullName: "Abdullah Khan",
        phone: "03001234567",
        address: "House 123 Gulshan",
        city: "Karachi",
        postalCode: "75300",
      },
      paymentMethod: "COD",
    });

  expect(response.status).toBe(400);
  expect(response.body.message).toContain("Insufficient stock");
  expect(mockProduct.updateOne).not.toHaveBeenCalled();
  expect(mockOrder.create).not.toHaveBeenCalled();
  expect(session.endSession).toHaveBeenCalled();
  });
});