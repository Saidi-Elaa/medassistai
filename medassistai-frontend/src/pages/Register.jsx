import RegisterForm from "../compenents/auth/RegisterForm";
import AnimatedBackground from "../compenents/ui/AnimatedBackground";
import ThemeToggle from "../compenents/auth/ThemeToggle";
import LanguageSelector from "../compenents/auth/LanguageSelector";
import MedicalIllustration from "../compenents/ui/MedicalIllustration";

function Register({
  goToLogin,
  language,
  setLanguage,
  darkMode,
  setDarkMode,
}) {
  return (
    <div
      className={`
        relative
        min-h-screen
        overflow-hidden
        transition-colors
        duration-500
        ${
          darkMode
            ? "bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950"
            : "bg-gradient-to-br from-cyan-50 via-white to-blue-100"
        }
      `}
    >

      {/* BACKGROUND */}
      <AnimatedBackground />

      {/* LANGUAGE + THEME */}
      <div className="absolute right-6 top-6 z-50 flex items-center gap-3">

        <LanguageSelector
          language={language}
          setLanguage={setLanguage}
        />

        <ThemeToggle
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

      </div>

      {/* MAIN */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-10">

        <div className="
          grid
          w-full
          max-w-[1700px]
          grid-cols-1
          items-center
          gap-10
          lg:grid-cols-2
        ">

          {/* IMAGE */}
          <div className="flex items-center justify-center">

            <div className="relative w-full max-w-3xl">

              <div
                className={`
                  absolute
                  inset-8
                  rounded-full
                  blur-3xl
                  ${
                    darkMode
                      ? "bg-blue-500/20"
                      : "bg-cyan-400/30"
                  }
                `}
              />

              <div className="relative w-full scale-110">
                <MedicalIllustration />
              </div>

            </div>

          </div>

          {/* REGISTER CARD */}
          <div className="mx-auto w-full max-w-lg">

            <div
              className={`
                rounded-[2rem]
                border
                px-8
                py-10
                shadow-[0_25px_80px_rgba(37,99,235,0.18)]
                backdrop-blur-xl
                sm:px-12
                sm:py-12
                ${
                  darkMode
                    ? "border-slate-700 bg-slate-900/90"
                    : "border-white/70 bg-white/85"
                }
              `}
            >

              {/* LOGO */}
              <div className="mb-8 text-center">

                <div
                  className="
                    mx-auto
                    mb-5
                    flex
                    h-16
                    w-16
                    items-center
                    justify-center
                    rounded-2xl
                    bg-gradient-to-br
                    from-blue-500
                    to-cyan-400
                    shadow-lg
                  "
                >
                  <span className="text-3xl">
                    🩺
                  </span>
                </div>

                <h1
                  className={`
                    text-4xl
                    font-extrabold
                    ${
                      darkMode
                        ? "text-cyan-400"
                        : "text-blue-700"
                    }
                  `}
                >
                  Create Account
                </h1>

                <p
                  className={`
                    mt-3
                    ${
                      darkMode
                        ? "text-gray-300"
                        : "text-gray-500"
                    }
                  `}
                >
                  Join MedAssistAI
                </p>

              </div>

              {/* REGISTER FORM */}
              <RegisterForm
                goToLogin={goToLogin}
              />

            </div>

            {/* SECURITY */}
            <p
              className={`
                mt-5
                text-center
                text-xs
                ${
                  darkMode
                    ? "text-gray-500"
                    : "text-gray-400"
                }
              `}
            >
              🔒 Your information is handled securely
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;