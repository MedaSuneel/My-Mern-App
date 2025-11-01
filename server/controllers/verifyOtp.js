import jwt from "jsonwebtoken";
import User from "../models/User.js";

//Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    //Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    //Check if user is already verified
    if (user.isVerified)
      return res.status(400).json({ message: "User already verified" });

    //Check if OTP matches and is not expired
    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // 5️⃣ Check expiry
    if (Date.now() > user.otpExpires) {
      user.otp = undefined;
      user.otpExpires = undefined;
      await user.save();
      return res
        .status(400)
        .json({ message: "OTP expired. Please register again." });
    }

    // 6️⃣ Mark verified, clear OTP fields
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    //Issue JWT Token(auto login after verification)
    const token = generateToken(user._id);

    //Respond to client
    res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (err) {
    console.error("OTP Verification error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
