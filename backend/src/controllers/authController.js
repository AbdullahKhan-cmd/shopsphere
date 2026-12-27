
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../utils/emailService.js";

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Register user and send OTP
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser?.isEmailVerified) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  let user;
  let isNewUser = false;

  if (existingUser) {
    existingUser.name = name;
    existingUser.password = password;
    existingUser.emailVerificationOTP = otp;
    existingUser.emailVerificationExpires = otpExpiry;
    existingUser.isActive = false;
    existingUser.isEmailVerified = false;

    user = await existingUser.save();
  } else {
    user = await User.create({
      name,
      email,
      password,
      isActive: false,
      isEmailVerified: false,
      emailVerificationOTP: otp,
      emailVerificationExpires: otpExpiry,
    });

    isNewUser = true;
  }

  try {
    await sendVerificationEmail(email, otp);
  } catch (error) {
    if (isNewUser) {
      await User.findByIdAndDelete(user._id);
    } else {
      user.emailVerificationOTP = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();
    }

    return res.status(500).json({
      success: false,
      message: "Unable to send verification email. Please try again.",
    });
  }

  res.status(201).json({
    success: true,
    message: "Verification code sent to your email",
    email,
  });
};

// Verify email OTP
export const verifyEmail = async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email }).select(
    "+emailVerificationOTP +emailVerificationExpires"
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Account not found",
    });
  }

  if (user.isEmailVerified) {
    return res.status(400).json({
      success: false,
      message: "Email is already verified",
    });
  }

  if (
    !user.emailVerificationOTP ||
    user.emailVerificationOTP !== otp ||
    !user.emailVerificationExpires ||
    user.emailVerificationExpires < new Date()
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired verification code",
    });
  }

  user.isEmailVerified = true;
  user.isActive = true;
  user.emailVerificationOTP = undefined;
  user.emailVerificationExpires = undefined;

  await user.save();

  res.status(200).json({
    success: true,
    message: "Email verified successfully. You can now log in.",
  });
};

// Resend registration OTP
export const resendOTP = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Account not found. Please register first.",
    });
  }

  if (user.isEmailVerified) {
    return res.status(400).json({
      success: false,
      message: "Email is already verified",
    });
  }

  const otp = generateOTP();

  user.emailVerificationOTP = otp;
  user.emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000);

  await user.save();

  try {
    await sendVerificationEmail(email, otp);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to send verification email. Please try again.",
    });
  }

  res.status(200).json({
    success: true,
    message: "A new verification code has been sent",
  });
};

// Forgot password - Send reset OTP
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({
    email,
    isEmailVerified: true,
    isActive: true,
  });

  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If an account exists with this email, a reset code will be sent.",
    });
  }

  const otp = generateOTP();

  user.passwordResetOTP = otp;
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);

  await user.save();

  try {
    await sendPasswordResetEmail(email, otp);
  } catch (error) {
    user.passwordResetOTP = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.status(500).json({
      success: false,
      message: "Unable to send password reset email. Please try again.",
    });
  }

  res.status(200).json({
    success: true,
    message: "If an account exists with this email, a reset code will be sent.",
  });
};

// Reset password using OTP
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await User.findOne({ email }).select(
    "+passwordResetOTP +passwordResetExpires"
  );

  if (!user || !user.isEmailVerified || !user.isActive) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired password reset code",
    });
  }

  if (
    !user.passwordResetOTP ||
    user.passwordResetOTP !== otp ||
    !user.passwordResetExpires ||
    user.passwordResetExpires < new Date()
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired password reset code",
    });
  }

  user.password = newPassword;
  user.passwordResetOTP = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  res.status(200).json({
    success: true,
    message: "Password reset successfully. You can now log in.",
  });
};

// Login user
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  if (!user.isEmailVerified) {
    return res.status(403).json({
      success: false,
      message: "Please verify your email before logging in.",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: "Your account is inactive",
    });
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};
