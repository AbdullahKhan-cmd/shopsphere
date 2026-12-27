import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import validateObjectId from "../middleware/validateObjectId.js";
import { createOrderSchema } from "../validators/orderValidator.js";

const router = express.Router();

router.use(protect);

// Customer routes
router.post("/", validate(createOrderSchema), createOrder);
router.get("/my-orders", getMyOrders);

router.get(
  "/:id",
  validateObjectId("id"),
  getOrderById
);
router.put("/:id/status", adminOnly, validateObjectId("id"), updateOrderStatus);

// Admin route
router.get("/", adminOnly, getAllOrders);

export default router;