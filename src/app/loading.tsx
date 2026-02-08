export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <div className="flex flex-col items-center gap-6">
        {/* Animated logo mark */}
        <div className="relative">
          {/* Outer ring */}
          <div className="h-14 w-14 animate-spin rounded-full border-[3px] border-zinc-800 border-t-hoppin-500" />
          {/* Inner dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-full bg-hoppin-500 animate-livePulse" />
          </div>
        </div>

        {/* Brand text */}
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-lg font-bold tracking-tight text-zinc-200">
            Hoppin
          </span>
          <div className="flex items-center gap-1.5">
            <div
              className="h-1 w-1 rounded-full bg-hoppin-500 animate-livePulse"
              style={{ animationDelay: "0ms" }}
            />
            <div
              className="h-1 w-1 rounded-full bg-hoppin-500 animate-livePulse"
              style={{ animationDelay: "300ms" }}
            />
            <div
              className="h-1 w-1 rounded-full bg-hoppin-500 animate-livePulse"
              style={{ animationDelay: "600ms" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
