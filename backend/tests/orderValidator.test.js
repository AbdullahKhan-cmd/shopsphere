import { describe, it, expect } from "vitest";
import { createOrderSchema } from "../src/validators/orderValidator.js";

describe("Order Validation Tests", () => {
  const validOrder = {
    shippingAddress: {
      fullName: "Abdullah Khan",
      phone: "03001234567",
      address: "House 123, Gulshan-e-Iqbal",
      city: "Karachi",
      postalCode: "75300",
    },
    paymentMethod: "COD",
  };

  it("should accept valid order data", () => {
    const result = createOrderSchema.safeParse(validOrder);
    expect(result.success).toBe(true);
  });

  it("should reject missing shipping address", () => {
    const result = createOrderSchema.safeParse({
      paymentMethod: "COD",
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid payment method", () => {
    const result = createOrderSchema.safeParse({
      ...validOrder,
      paymentMethod: "Bitcoin",
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid phone number length", () => {
    const result = createOrderSchema.safeParse({
      ...validOrder,
      shippingAddress: {
        ...validOrder.shippingAddress,
        phone: "123",
      },
    });

    expect(result.success).toBe(false);
  });

  it("should default payment method to COD", () => {
    const { paymentMethod, ...orderWithoutPayment } = validOrder;

    const result = createOrderSchema.safeParse(orderWithoutPayment);

    expect(result.success).toBe(true);
    expect(result.data.paymentMethod).toBe("COD");
  });
});