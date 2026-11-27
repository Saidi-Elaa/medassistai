function Dashboard({
  user,
  goToMedicalAssistant,
  goToBloodTestAnalysis,
  goToAdmin,
  goToLogin,
}) {
  const isAdmin = user?.role === "ADMIN";

  // goToLogin = logout in App.jsx (clears the saved session)
  const handleLogout = () => {
    goToLogin();
  };

  return (
    <div
      className="
        min-h-screen
        bg-gradient-to-br
        from-cyan-50
        via-white
        to-blue-100
      "
    >
      {/* ================= HEADER ================= */}

      <header
        className="
          flex
          items-center
          justify-between
          px-8
          py-6
        "
      >
        <h1
          className="
            text-2xl
            font-bold
            text-blue-700
          "
        >
          🩺 MedAssistAI
        </h1>

        <div className="flex items-center gap-3">
          {user && (
            <span className="hidden text-sm text-gray-500 sm:inline">
              {user.firstName} {user.lastName}
            </span>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={goToAdmin}
              className="
                rounded-full
                bg-gradient-to-r
                from-blue-600
                to-cyan-500
                px-5
                py-2
                font-semibold
                text-white
                shadow-md
                transition
                hover:shadow-lg
              "
            >
              🛡️ Admin Panel
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="
              rounded-full
              bg-white
              px-5
              py-2
              text-gray-600
              shadow-md
              transition
              hover:shadow-lg
            "
          >
            Logout
          </button>
        </div>
      </header>

      {/* ================= MAIN ================= */}

      <main
        className="
          flex
          flex-col
          items-center
          px-6
          pt-16
          pb-16
        "
      >
        <h2
          className="
            text-center
            text-4xl
            font-bold
            text-gray-800
            md:text-5xl
          "
        >
          How can I help you today?
        </h2>

        <p
          className="
            mt-4
            max-w-xl
            text-center
            text-gray-500
          "
        >
          Choose a service to get started with MedAssistAI.
        </p>

        {/* ================= FEATURES ================= */}

        <div
          className="
            mt-14
            grid
            w-full
            max-w-4xl
            grid-cols-1
            gap-8
            md:grid-cols-2
          "
        >
          {/* ================= MEDICAL ASSISTANT ================= */}

          <button
            type="button"
            onClick={goToMedicalAssistant}
            className="
              group
              w-full
              rounded-3xl
              border
              border-blue-100
              bg-white
              p-8
              text-left
              shadow-lg
              transition-all
              duration-300
              hover:-translate-y-2
              hover:shadow-2xl
              hover:border-blue-200
            "
          >
            <div
              className="
                mb-6
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-br
                from-blue-500
                to-cyan-400
                text-3xl
                shadow-md
                transition-transform
                duration-300
                group-hover:scale-110
              "
            >
              💬
            </div>

            <h3
              className="
                text-2xl
                font-bold
                text-blue-700
              "
            >
              Medical Assistant
            </h3>

            <p
              className="
                mt-3
                leading-6
                text-gray-500
              "
            >
              Ask medical questions and receive
              clear, simple and educational answers
              from your intelligent medical assistant.
            </p>

            <div
              className="
                mt-6
                font-semibold
                text-cyan-600
                transition
                group-hover:translate-x-1
              "
            >
              Start conversation →
            </div>
          </button>

          {/* ================= BLOOD TEST ANALYSIS ================= */}

          <button
            type="button"
            onClick={goToBloodTestAnalysis}
            className="
              group
              w-full
              rounded-3xl
              border
              border-cyan-100
              bg-white
              p-8
              text-left
              shadow-lg
              transition-all
              duration-300
              hover:-translate-y-2
              hover:shadow-2xl
              hover:border-cyan-200
            "
          >
            <div
              className="
                mb-6
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-br
                from-cyan-500
                to-blue-500
                text-3xl
                shadow-md
                transition-transform
                duration-300
                group-hover:scale-110
              "
            >
              🩸
            </div>

            <h3
              className="
                text-2xl
                font-bold
                text-blue-700
              "
            >
              Blood Test Analysis
            </h3>

            <p
              className="
                mt-3
                leading-6
                text-gray-500
              "
            >
              Upload a blood test image and get
              a clear explanation of the visible
              laboratory results.
            </p>

            <div
              className="
                mt-6
                font-semibold
                text-cyan-600
                transition
                group-hover:translate-x-1
              "
            >
              Analyze blood test →
            </div>
          </button>
        </div>

        {/* ================= SAFETY MESSAGE ================= */}

        <div
          className="
            mt-10
            flex
            max-w-3xl
            items-start
            gap-3
            rounded-2xl
            border
            border-amber-100
            bg-amber-50
            px-5
            py-4
          "
        >
          <span className="text-lg">
            ⚠️
          </span>

          <p
            className="
              text-sm
              leading-6
              text-amber-700
            "
          >
            MedAssistAI provides general medical information
            and does not replace professional medical advice.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;