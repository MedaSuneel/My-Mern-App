import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const VerifyEmail = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const email = state?.email;
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const handleOtpChange = (e, idx) => {
    const val = e.target.value.replace(/\D/, ""); // Only allow digits
    if (val.length > 1) return; // Prevent entering more than one digit
    const nextOtp = [...otp];
    nextOtp[idx] = val;
    setOtp(nextOtp);

    // Move to next input
    if (val && idx < 5) {
      document.getElementById("otp-" + (idx + 1)).focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length < 6) {
      toast.error("Please enter the complete OTP");
      return;
    }

    const loadingToast = toast.loading("Verifying OTP...");

    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: enteredOtp }),
      });

      const data = await res.json();
      toast.dismiss(loadingToast);

      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        toast.success("Email verified successfully!");
        navigate("/");
      } else {
        toast.error(data.message || "Invalid or Expired OTP");
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Network error. Please try again.");
    }
  };

  const handleReSendOtp = async () => {
    const loadingToast = toast.loading("Resending OTP...");

    try {
      const res = await fetch("http://localhost:5000/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      toast.dismiss(loadingToast);
      if (res.ok) toast.success(data.message);
      else toast.error(data.message);
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Network error while resending OTP");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
      <Toaster position="top-center" />
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8 sm:p-10">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Verify Your Email
        </h2>
        <p className="text-center text-sm text-gray-500 mb-6">
          We've sent a 6-digit OTP to <strong>{email}</strong>. Enter it below
          to activate your account.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex justify-center gap-2 mb-4">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-${idx}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(e, idx)}
                className="w-12 h-12 text-center border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Verify OTP
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Didn’t receive the OTP?{" "}
          <button
            onClick={handleReSendOtp}
            className="text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            Resend
          </button>
        </p>
      </div>
    </div>
  );
};

export default VerifyEmail;
