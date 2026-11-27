import { useState } from "react";
import { loginRequest, saveSession } from "../../services/api";

function LoginForm({
  goToRegister,
  goToDashboard,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    // Vérification des champs
    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // Connexion via le backend (JWT)
      const { token, user } = await loginRequest(
        email.trim(),
        password
      );

      // Session conservée après rafraîchissement de la page
      saveSession(token, user);

      // Aller au Dashboard
      goToDashboard(user);
    } catch (err) {
      setError(err.message || "Incorrect email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleLogin}
      className="space-y-5"
    >

      {/* EMAIL */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Email
        </label>

        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="Enter your email"
          disabled={loading}
          className="
            w-full
            rounded-xl
            border
            border-gray-200
            bg-white
            px-4
            py-3
            text-gray-800
            outline-none
            transition
            placeholder:text-gray-400
            focus:border-blue-500
            focus:ring-2
            focus:ring-blue-100
            disabled:cursor-not-allowed
            disabled:bg-gray-100
          "
        />
      </div>

      {/* PASSWORD */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          placeholder="Enter your password"
          disabled={loading}
          className="
            w-full
            rounded-xl
            border
            border-gray-200
            bg-white
            px-4
            py-3
            text-gray-800
            outline-none
            transition
            placeholder:text-gray-400
            focus:border-blue-500
            focus:ring-2
            focus:ring-blue-100
            disabled:cursor-not-allowed
            disabled:bg-gray-100
          "
        />
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          className="
            rounded-xl
            border
            border-red-200
            bg-red-50
            px-4
            py-3
            text-sm
            font-medium
            text-red-600
          "
        >
          ⚠️ {error}
        </div>
      )}

      {/* LOGIN BUTTON */}
      <button
        type="submit"
        disabled={loading}
        className="
          w-full
          rounded-xl
          bg-gradient-to-r
          from-blue-600
          to-cyan-500
          px-6
          py-3.5
          font-semibold
          text-white
          shadow-lg
          transition
          duration-200
          hover:scale-[1.01]
          hover:shadow-xl
          active:scale-[0.99]
          disabled:cursor-not-allowed
          disabled:opacity-70
        "
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>

      {/* REGISTER LINK */}
      <p className="text-center text-sm text-gray-500">
        Don't have an account?{" "}

        <button
          type="button"
          onClick={goToRegister}
          disabled={loading}
          className="
            font-semibold
            text-blue-600
            transition
            hover:text-cyan-500
            disabled:cursor-not-allowed
          "
        >
          Sign Up
        </button>
      </p>

    </form>
  );
}

export default LoginForm;