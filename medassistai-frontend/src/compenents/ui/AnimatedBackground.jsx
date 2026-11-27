function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">

      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-300 rounded-full opacity-20 blur-3xl animate-pulse"></div>

      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-blue-500 rounded-full opacity-20 blur-3xl animate-pulse"></div>

      <div className="absolute top-1/3 left-1/2 w-80 h-80 bg-sky-400 rounded-full opacity-10 blur-3xl animate-pulse"></div>

    </div>
  );
}

export default AnimatedBackground;