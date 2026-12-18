import React from 'react';

export const AnimatedBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      data-testid="animated-background"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle animated perspective grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-60 dark:opacity-75 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_85%)]" />

      {/* Hero top-left luminous indigo-blue aurora */}
      <div className="animate-ambient-a absolute -top-28 -left-24 h-[32rem] w-[32rem] rounded-full bg-gradient-to-br from-indigo-500/35 via-blue-500/25 to-cyan-400/20 dark:from-indigo-500/40 dark:via-blue-500/30 dark:to-cyan-400/25 blur-3xl" />

      {/* Hero top-right luminous violet-purple aurora */}
      <div
        className="animate-ambient-b absolute top-0 -right-24 h-[34rem] w-[34rem] rounded-full bg-gradient-to-bl from-violet-600/35 via-purple-500/25 to-indigo-500/20 dark:from-violet-600/40 dark:via-fuchsia-500/25 dark:to-indigo-500/25 blur-3xl"
        style={{ animationDelay: '-4s' }}
      />

      {/* Mid-page cyan-blue sweeping glow */}
      <div
        className="animate-ambient-c absolute top-[32%] left-1/4 h-[28rem] w-[36rem] rounded-full bg-gradient-to-r from-cyan-400/25 via-indigo-500/25 to-purple-500/25 dark:from-cyan-400/30 dark:via-blue-600/25 dark:to-violet-500/30 blur-3xl"
        style={{ animationDelay: '-2s' }}
      />

      {/* Lower-page ambient indigo-violet glow */}
      <div
        className="animate-ambient-a absolute bottom-10 right-[10%] h-[30rem] w-[30rem] rounded-full bg-gradient-to-tr from-indigo-500/25 via-violet-500/25 to-cyan-400/20 dark:from-indigo-500/35 dark:via-purple-500/30 dark:to-cyan-400/25 blur-3xl"
        style={{ animationDelay: '-7s' }}
      />

      {/* Glowing floating particles across viewport */}
      <span
        className="animate-particle absolute top-24 left-[12%] h-2.5 w-2.5 rounded-full bg-cyan-400/80 shadow-[0_0_16px_rgba(34,211,238,0.85)]"
      />
      <span
        className="animate-particle-alt absolute top-36 right-[16%] h-3 w-3 rounded-full bg-indigo-400/80 shadow-[0_0_18px_rgba(129,140,248,0.85)]"
        style={{ animationDelay: '-2s' }}
      />
      <span
        className="animate-particle absolute top-72 left-[44%] h-2 w-2 rounded-full bg-violet-400/85 shadow-[0_0_14px_rgba(167,139,250,0.85)]"
        style={{ animationDelay: '-5s' }}
      />
      <span
        className="animate-particle-alt hidden sm:block absolute top-[26%] right-[8%] h-3.5 w-3.5 rounded-full bg-blue-400/75 shadow-[0_0_20px_rgba(96,165,250,0.8)]"
        style={{ animationDelay: '-3.5s' }}
      />
      <span
        className="animate-particle hidden sm:block absolute top-[45%] left-[7%] h-3 w-3 rounded-full bg-purple-400/75 shadow-[0_0_18px_rgba(192,132,252,0.8)]"
        style={{ animationDelay: '-6s' }}
      />
      <span
        className="animate-particle-alt hidden sm:block absolute top-[62%] right-[14%] h-2.5 w-2.5 rounded-full bg-cyan-300/80 shadow-[0_0_16px_rgba(103,232,249,0.85)]"
        style={{ animationDelay: '-1.5s' }}
      />
      <span
        className="animate-particle hidden sm:block absolute top-[78%] left-[22%] h-2.5 w-2.5 rounded-full bg-indigo-400/75 shadow-[0_0_16px_rgba(129,140,248,0.8)]"
        style={{ animationDelay: '-4.2s' }}
      />
      <span
        className="animate-particle-alt hidden md:block absolute top-[88%] right-[28%] h-3 w-3 rounded-full bg-violet-400/75 shadow-[0_0_18px_rgba(167,139,250,0.8)]"
        style={{ animationDelay: '-7.5s' }}
      />
    </div>
  );
};
