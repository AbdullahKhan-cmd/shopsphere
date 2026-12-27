
import express from "express";

import validateObjectId from "../middleware/validateObjectId.js";

import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import upload from "../middleware/uploadMiddleware.js";
import { createProductSchema } from "../validators/productvalidator.js";

const router = express.Router();

// Public routes
router.get("/", getProducts);
router.get("/:id", validateObjectId("id"), getProductById);

// Admin-only routes
router.post(
  "/",
  protect,
  adminOnly,
  upload.array("images", 5),
  validate(createProductSchema),
  createProduct
);

router.put(
  "/:id",
  protect,
  adminOnly,
  validateObjectId("id"),
  upload.array("images", 5),
  validate(createProductSchema),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  validateObjectId("id"),
  deleteProduct
);

export default router;
