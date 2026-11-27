import { useState } from "react";
import { Globe } from "lucide-react";

function LanguageSelector({ language, setLanguage }) {
  const [open, setOpen] = useState(false);

  const languages = [
    { code: "fr", label: "Français" },
    { code: "en", label: "English" },
    { code: "ar", label: "العربية" },
  ];

  return (
    <div className="relative">

      {/* Icône langue */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="
          flex
          items-center
          justify-center
          w-11
          h-11
          rounded-full
          bg-white/90
          backdrop-blur-md
          shadow-md
          border
          border-white
          text-gray-600
          hover:text-blue-600
          hover:scale-105
          transition
        "
        title="Language"
      >
        <Globe size={20} />
      </button>

      {/* Menu */}
      {open && (
        <div
          className="
            absolute
            right-0
            mt-3
            w-36
            rounded-2xl
            bg-white
            shadow-xl
            border
            border-gray-100
            p-2
            z-50
          "
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                setLanguage(lang.code);
                setOpen(false);
              }}
              className={`
                w-full
                text-left
                px-3
                py-2
                rounded-xl
                text-sm
                transition
                ${
                  language === lang.code
                    ? "bg-blue-50 text-blue-600 font-semibold"
                    : "text-gray-600 hover:bg-gray-50"
                }
              `}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}

    </div>
  );
}

export default LanguageSelector;