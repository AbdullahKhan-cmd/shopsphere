
import { z } from "zod";

const numberField = z.preprocess(
  (value) => {
    if (typeof value === "string" && value.trim() !== "") {
      return Number(value);
    }
    return value;
  },
  z.number()
);

const discountField = z.preprocess(
  (value) => {
    if (value === "" || value === undefined || value === null) {
      return null;
    }

    if (typeof value === "string") {
      return Number(value);
    }

    return value;
  },
  z.number().positive().nullable().optional()
);

const booleanField = z.preprocess(
  (value) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  },
  z.boolean()
);

export const createProductSchema = z.object({
  name: z.string().trim().min(3).max(150),

  slug: z.string().trim().min(3).max(180),

  description: z.string().trim().min(10),

  brand: z.string().trim().optional(),

  category: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID"),

  price: numberField.pipe(z.number().positive()),

  discountPrice: discountField,

  stock: numberField.pipe(z.number().int().min(0)),

  isFeatured: booleanField.optional(),

  isActive: booleanField.optional(),
});
