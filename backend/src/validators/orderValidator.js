import { z } from "zod";

export const createOrderSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(20),
    address: z.string().trim().min(5).max(250),
    city: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(3).max(15),
    country: z.string().trim().min(2).max(100).optional(),
  }),

  paymentMethod: z.enum(["COD", "Card"]).default("COD"),
});