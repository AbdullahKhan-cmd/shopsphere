
import User from "../models/User.js";

// Get logged-in user's profile
export const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "name email role avatar createdAt"
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  res.status(200).json({
    success: true,
    user,
  });
};

// Update logged-in user's profile
export const updateMyProfile = async (req, res) => {
  const name = req.body.name?.trim();

  if (!name || name.length < 2 || name.length > 50) {
    return res.status(400).json({
      success: false,
      message: "Name must be between 2 and 50 characters",
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name },
    {
      new: true,
      runValidators: true,
    }
  ).select("name email role avatar createdAt");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user,
  });
};
