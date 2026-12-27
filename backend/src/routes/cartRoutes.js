import validateObjectId from "../middleware/validateObjectId.js";

import express from "express";

import {
  getCart,
  addToCart,
  removeFromCart,
  updateCartItem,
} from "../controllers/cartController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require authentication
router.use(protect);

// Get customer cart
router.get("/", getCart);

// Add product to cart
router.post("/add", addToCart);

// Update product quantity in cart
router.put(
  "/update/:productId",
  validateObjectId("productId"),
  updateCartItem
);

// Remove product from cart
router.delete(
  "/remove/:productId",
  validateObjectId("productId"),
  removeFromCart
);

export default router;
