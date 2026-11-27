import { useState } from "react";
import { registerRequest } from "../../services/api";

function RegisterForm({ goToLogin }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Vérification des champs
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    // Vérification email
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    // Vérification mot de passe
    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    // Vérification confirmation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // Création du compte via le backend
      await registerRequest({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      setLoading(false);
      setError(err.message || "Unable to create the account.");
      return;
    }

    setLoading(false);

    setSuccess(
      "Account created successfully! You can now sign in."
    );

    // Vider les champs
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

    // Retour au Login après 1 seconde
    setTimeout(() => {
      goToLogin();
    }, 1000);
  };

  return (
    <form
      onSubmit={handleRegister}
      className="space-y-4"
    >

      {/* FIRST NAME */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          First Name
        </label>

        <input
          type="text"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value);
            setError("");
          }}
          placeholder="Enter your first name"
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
            disabled:bg-gray-100
          "
        />
      </div>

      {/* LAST NAME */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Last Name
        </label>

        <input
          type="text"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value);
            setError("");
          }}
          placeholder="Enter your last name"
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
            disabled:bg-gray-100
          "
        />
      </div>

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
          placeholder="Create a password"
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
            disabled:bg-gray-100
          "
        />
      </div>

      {/* CONFIRM PASSWORD */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Confirm Password
        </label>

        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setError("");
          }}
          placeholder="Confirm your password"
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
            disabled:bg-gray-100
          "
        />
      </div>

      {/* ERROR */}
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

      {/* SUCCESS */}
      {success && (
        <div
          className="
            rounded-xl
            border
            border-green-200
            bg-green-50
            px-4
            py-3
            text-sm
            font-medium
            text-green-600
          "
        >
          ✅ {success}
        </div>
      )}

      {/* REGISTER BUTTON */}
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
        {loading ? "Creating account..." : "Create Account"}
      </button>

      {/* LOGIN LINK */}
      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}

        <button
          type="button"
          onClick={goToLogin}
          disabled={loading}
          className="
            font-semibold
            text-blue-600
            transition
            hover:text-cyan-500
            disabled:cursor-not-allowed
          "
        >
          Sign In
        </button>
      </p>

    </form>
  );
}

export default RegisterForm;