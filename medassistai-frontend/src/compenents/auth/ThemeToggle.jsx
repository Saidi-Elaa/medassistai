import { Moon, Sun } from "lucide-react";

function ThemeToggle({ darkMode, setDarkMode }) {
  return (
    <button
      type="button"
      onClick={() => setDarkMode(!darkMode)}
      className={`
        w-11
        h-11
        rounded-full
        flex
        items-center
        justify-center
        shadow-md
        hover:scale-110
        transition-all
        ${
          darkMode
            ? "bg-slate-800 text-yellow-300"
            : "bg-white text-slate-700"
        }
      `}
      title={darkMode ? "Light mode" : "Dark mode"}
    >
      {darkMode ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}

export default ThemeToggle;