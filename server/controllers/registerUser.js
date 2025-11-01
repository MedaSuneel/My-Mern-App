import bcrypt from "bcryptjs";
import User from "../models/User.js";
import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";

dotenv.config(); // Load environment variables

// Set SendGrid API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000; // 10 min validity

    // Save user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      isVerified: false,
      otp,
      otpExpires,
    });

    await newUser.save();

    // Send OTP email
    const msg = {
      to: email,
      from: process.env.FROM_EMAIL, // must match verified sender in SendGrid
      subject: "Email Verification OTP",
      html: `
        <div style="font-family:sans-serif; line-height:1.5;">
          <h2>Welcome, ${name} 👋</h2>
          <p>Your OTP for email verification is:</p>
          <h1 style="color:#4CAF50; letter-spacing:3px;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
          <p>If you didn’t request this, please ignore this email.</p>
        </div>
      `,
    };

    await sgMail.send(msg);

    res.status(201).json({
      success: true,
      message:
        "OTP sent to your email. Please verify to activate your account.",
    });
  } catch (err) {
    console.error("Register error:", err);
    if (err.code === 401) {
      return res.status(401).json({
        message:
          "SendGrid authentication failed. Check your API key or sender verification.",
      });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
