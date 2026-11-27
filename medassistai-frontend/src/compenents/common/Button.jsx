function Button({
  children,
  type = "button",
  onClick,
  className = "",
  disabled = false,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        px-6 py-3
        rounded-xl
        bg-blue-600
        text-white
        font-semibold
        shadow-lg
        hover:bg-blue-700
        hover:scale-105
        transition-all
        duration-300
        disabled:opacity-50
        ${className}
      `}
    >
      {children}
    </button>
  );
}

export default Button;