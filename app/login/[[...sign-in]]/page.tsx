"use client";

import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712]">

      {/* Main Spotlight */}
      <div className="absolute left-1/2 top-0 h-[800px] w-[800px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[180px]" />

      {/* Secondary Glows */}
      <div className="absolute left-[15%] top-[35%] h-[350px] w-[350px] rounded-full bg-blue-500/10 blur-[140px]" />
      <div className="absolute right-[10%] bottom-[15%] h-[300px] w-[300px] rounded-full bg-sky-400/10 blur-[140px]" />

      {/* Rain */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => (
          <span
            key={i}
            className="absolute w-[1px] rounded-full bg-gradient-to-b from-transparent via-cyan-300/50 to-transparent"
            style={{
              left: `${(i * 1.37) % 100}%`,
              top: "-120px",
              height: `${40 + (i % 4) * 20}px`,
              animation: `rain ${3 + (i % 4)}s linear infinite`,
              animationDelay: `${(i % 10) * 0.4}s`,
            }}
          />
        ))}
      </div>

      {/* Dot Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.8) 0.7px, transparent 0.7px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.45)_100%)]" />

      {/* Clerk Sign In */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <SignIn
          path="/login"
          routing="path"
          signUpUrl="/signup"
          forceRedirectUrl="/dashboard"
        />
      </div>

      {/* Local CSS */}
      <style jsx>{`
        @keyframes rain {
          0% {
            transform: translate3d(0, -120px, 0) rotate(12deg);
            opacity: 0;
          }

          10% {
            opacity: 1;
          }

          100% {
            transform: translate3d(-120px, 120vh, 0) rotate(12deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}