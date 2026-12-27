
import express from "express";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  registerUser,
  loginUser,
  verifyEmail,
  resendOTP,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import {
  getMyProfile,
  updateMyProfile,
} from "../controllers/profileController.js";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendOTPSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/authValidator.js";

const router = express.Router();

router.post("/register", authLimiter, validate(registerSchema), registerUser);
router.post("/verify-email", authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post("/resend-otp", authLimiter, validate(resendOTPSchema), resendOTP);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", authLimiter, validate(resetPasswordSchema), resetPassword);
router.post("/login", authLimiter, validate(loginSchema), loginUser);

// Protected profile routes
router.get("/me", protect, getMyProfile);
router.patch("/me", protect, updateMyProfile);

export default router;
