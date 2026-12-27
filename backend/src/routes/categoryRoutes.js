
import express from "express";

import {
  getCategories,
  getCategoryBySlug,
  createCategory,
} from "../controllers/categoryController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { createCategorySchema } from "../validators/categoryValidator.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/:slug", getCategoryBySlug);

// Admin-only route
router.post(
  "/",
  protect,
  adminOnly,
  validate(createCategorySchema),
  createCategory
);
export default router;
