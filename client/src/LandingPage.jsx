import { useNavigate, Link } from "react-router-dom";

function LandingPage() {
  const navigate = useNavigate();
  return (
    <div>
      <p className="text-4xl text-black text-center">LandingPage</p>
      <button
        onClick={() => navigate("/register")}
        className="w-100 bg-indigo-600 center text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
      >
        Register
      </button>
    </div>
  );
}

export default LandingPage;
