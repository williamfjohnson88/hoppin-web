import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4">
      {/* Glow effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-hoppin-500/8 blur-[120px]" />
      </div>

      <div className="relative z-10 text-center">
        {/* Large 404 */}
        <h1 className="mb-2 text-[8rem] font-extrabold leading-none tracking-tighter text-zinc-800 sm:text-[10rem]">
          4
          <span className="relative inline-block text-hoppin-500">
            0
            <span className="absolute -bottom-1 left-0 right-0 h-1.5 rounded-full bg-hoppin-500/40" />
          </span>
          4
        </h1>

        <h2 className="mb-3 text-2xl font-semibold text-zinc-200 sm:text-3xl">
          Page not found
        </h2>

        <p className="mx-auto mb-8 max-w-sm text-sm text-zinc-500">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-hoppin-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-hoppin-600 hover:shadow-lg hover:shadow-hoppin-500/20 focus:outline-none focus:ring-2 focus:ring-hoppin-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
              />
            </svg>
            Go back home
          </Link>
        </div>
      </div>
    </div>
  );
}
