
import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const mockUser = vi.hoisted(() => ({
  findOne: vi.fn(),
  create: vi.fn(),
}));

const mockEmailService = vi.hoisted(() => ({
  sendVerificationEmail: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
}));

vi.mock("../src/models/User.js", () => ({
  default: mockUser,
}));

vi.mock("../src/utils/emailService.js", () => ({
  sendVerificationEmail: mockEmailService.sendVerificationEmail,
  sendPasswordResetEmail: mockEmailService.sendPasswordResetEmail,
}));

import app from "../src/app.js";

beforeEach(() => {
  vi.clearAllMocks();

  mockEmailService.sendVerificationEmail.mockResolvedValue(true);
  mockEmailService.sendPasswordResetEmail.mockResolvedValue(true);
});

describe("Authentication API Tests", () => {
  it("should reject registration with invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdullah Khan",
        email: "invalid-email",
        password: "StrongPass123",
      });

    expect(response.status).toBe(400);
  });

  it("should register a new user and send verification OTP", async () => {
    mockUser.findOne.mockResolvedValue(null);

    mockUser.create.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      role: "customer",
      isActive: false,
      isEmailVerified: false,
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdullah Khan",
        email: "abdullah@example.com",
        password: "StrongPass123",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "Verification code sent to your email"
    );
    expect(response.body.token).toBeUndefined();

    expect(mockUser.create).toHaveBeenCalled();
    expect(
      mockEmailService.sendVerificationEmail
    ).toHaveBeenCalledWith(
      "abdullah@example.com",
      expect.any(String)
    );
  });

  it("should reject an already verified email", async () => {
    mockUser.findOne.mockResolvedValue({
      email: "abdullah@example.com",
      isEmailVerified: true,
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdullah Khan",
        email: "abdullah@example.com",
        password: "StrongPass123",
      });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it("should reject registration with short password", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Abdullah Khan",
        email: "abdullah@example.com",
        password: "123",
      });

    expect(response.status).toBe(400);
  });

  it("should reject login with missing password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "abdullah@example.com",
      });

    expect(response.status).toBe(400);
  });

  it("should login an existing verified user successfully", async () => {
    const mockExistingUser = {
      _id: "507f1f77bcf86cd799439011",
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      role: "customer",
      isActive: true,
      isEmailVerified: true,
      comparePassword: vi.fn().mockResolvedValue(true),
    };

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(mockExistingUser),
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "abdullah@example.com",
        password: "StrongPass123",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });

  it("should reject login with incorrect password", async () => {
    const mockExistingUser = {
      _id: "507f1f77bcf86cd799439011",
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      role: "customer",
      isActive: true,
      isEmailVerified: true,
      comparePassword: vi.fn().mockResolvedValue(false),
    };

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(mockExistingUser),
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "abdullah@example.com",
        password: "WrongPassword123",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should reject login for inactive account", async () => {
    const mockExistingUser = {
      _id: "507f1f77bcf86cd799439011",
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      role: "customer",
      isActive: false,
      isEmailVerified: true,
      comparePassword: vi.fn().mockResolvedValue(true),
    };

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(mockExistingUser),
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "abdullah@example.com",
        password: "StrongPass123",
      });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it("should reject login if email is not verified", async () => {
    const mockExistingUser = {
      _id: "507f1f77bcf86cd799439011",
      name: "Abdullah Khan",
      email: "abdullah@example.com",
      role: "customer",
      isActive: false,
      isEmailVerified: false,
      comparePassword: vi.fn().mockResolvedValue(true),
    };

    mockUser.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(mockExistingUser),
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "abdullah@example.com",
        password: "StrongPass123",
      });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });
});
