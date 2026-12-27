import validateObjectId from "../middleware/validateObjectId.js";
import express from "express";

import {
  getProductReviews,
  createReview,
} from "../controllers/reviewController.js";

import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { createReviewSchema } from "../validators/reviewValidator.js";

const router = express.Router();

// Public route: Get product reviews
router.get(
  "/:productId",
  validateObjectId("productId"),
  getProductReviews
);

// Protected route: Submit a product review
router.post(
  "/:productId",
  validateObjectId("productId"),
  protect,
  validate(createReviewSchema),
  createReview
);

export default router;
