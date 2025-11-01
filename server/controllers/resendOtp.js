import User from "../models/User.js";
import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";

dotenv.config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check verification status
    if (user.isVerified) {
      return res.status(400).json({ message: "User already verified" });
    }

    // Generate new OTP and expiry
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000; // 10 min

    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    // Send OTP email using SendGrid
    const msg = {
      to: email,
      from: process.env.FROM_EMAIL, // Must be verified sender in SendGrid
      subject: "New OTP for Email Verification",
      html: `
        <div style="font-family:sans-serif;">
          <h2>New OTP Requested</h2>
          <p>Your new OTP is:</p>
          <h1 style="color:#4CAF50; letter-spacing:3px;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
        </div>
      `,
    };

    await sgMail.send(msg);

    res.status(200).json({
      success: true,
      message: "New OTP sent to your email",
    });
  } catch (err) {
    console.error("Resend OTP error:", err);
    if (err.code === 401) {
      return res.status(401).json({
        message:
          "SendGrid authentication failed. Check your API key or verified sender email.",
      });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
