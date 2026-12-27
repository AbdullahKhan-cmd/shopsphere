
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export const sendVerificationEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"ShopSphere" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify Your ShopSphere Account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #6c3cff;">Welcome to ShopSphere!</h2>
        <p>Use the verification code below to verify your email address.</p>
        <h1 style="letter-spacing: 8px; text-align: center; color: #6c3cff;">${otp}</h1>
        <p>This code expires in 10 minutes.</p>
        <p>If you did not create this account, please ignore this email.</p>
        <hr />
        <p style="color: #888;">ShopSphere Team</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"ShopSphere" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Reset Your ShopSphere Password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #6c3cff;">Password Reset Request</h2>
        <p>We received a request to reset your ShopSphere password.</p>
        <p>Your password reset verification code is:</p>
        <h1 style="letter-spacing: 8px; text-align: center; color: #6c3cff;">${otp}</h1>
        <p>This code expires in 10 minutes.</p>
        <p>If you did not request a password reset, please ignore this email. Your password will remain unchanged.</p>
        <hr />
        <p style="color: #888;">ShopSphere Team</p>
      </div>
    `,
  });
};
