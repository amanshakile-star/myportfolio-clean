import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

export const PageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.995 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ProfilePhotoProps {
  src: string;
  alt: string;
}

const VERIFIED_TECH_BADGES = [
  {
    name: 'React',
    positionClass: '-top-5 left-1/2 -translate-x-1/2',
    spinDuration: 7,
    accentClass:
      'text-cyan-500 dark:text-cyan-400 border-cyan-400/50 shadow-[0_6px_22px_rgba(34,211,238,0.35)]',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    name: 'TypeScript',
    positionClass: 'top-1/2 -right-5 -translate-y-1/2',
    spinDuration: 8,
    accentClass:
      'text-blue-600 dark:text-blue-400 border-blue-400/50 shadow-[0_6px_22px_rgba(96,165,250,0.35)]',
    icon: (
      <span className="text-xs font-mono font-extrabold tracking-tight">
        TS
      </span>
    ),
  },
  {
    name: 'Kotlin',
    positionClass: '-bottom-5 left-1/2 -translate-x-1/2',
    spinDuration: 7.5,
    accentClass:
      'text-purple-600 dark:text-purple-400 border-purple-400/50 shadow-[0_6px_22px_rgba(167,139,250,0.35)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M3 3h18L12 12l9 9H3V3z" />
      </svg>
    ),
  },
  {
    name: 'Firebase',
    positionClass: 'top-1/2 -left-5 -translate-y-1/2',
    spinDuration: 8.5,
    accentClass:
      'text-amber-500 dark:text-amber-400 border-amber-400/50 shadow-[0_6px_22px_rgba(251,191,36,0.35)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M5.5 18.2L7.2 5.4c.1-.7 1-.9 1.4-.3l2.9 4.7 2.1-3.2c.4-.6 1.3-.5 1.5.2l3.4 11.4-6.5 3.6-6.5-3.6z" />
      </svg>
    ),
  },
];

export const ProfilePhoto: React.FC<ProfilePhotoProps> = ({ src, alt }) => {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 220, damping: 18, mass: 0.55 };
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-14, 14]),
    springConfig
  );
  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [14, -14]),
    springConfig
  );
  const glowX = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-18, 18]),
    springConfig
  );
  const glowY = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [-18, 18]),
    springConfig
  );

  const lightPercentX = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [10, 90]),
    springConfig
  );
  const lightPercentY = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [10, 90]),
    springConfig
  );
  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${lightPercentX}% ${lightPercentY}%, rgba(255,255,255,0.34), rgba(99,102,241,0.12) 38%, transparent 65%)`;

  const shadowX = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [16, -16]),
    springConfig
  );
  const shadowY = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [18, -10]),
    springConfig
  );
  const dynamicShadow = useMotionTemplate`${shadowX}px ${shadowY}px 42px -8px rgba(99, 102, 241, 0.45)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === 'touch' || !containerRef.current) {
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, nx)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="relative p-7 sm:p-8 max-w-[280px] sm:max-w-[310px] md:max-w-full mx-auto select-none">
      <div
        ref={containerRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-testid="profile-photo-3d"
        className="relative group"
        style={{ perspective: 900 }}
      >
        {/* Luminous animated circular aura behind portrait */}
        <motion.div
          aria-hidden="true"
          style={
            shouldReduceMotion
              ? undefined
              : {
                  x: glowX,
                  y: glowY,
                }
          }
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: isHovered ? 1 : [0.65, 0.95, 0.65],
                  scale: isHovered ? 1.08 : [0.97, 1.04, 0.97],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: isHovered ? 0.25 : 4.2,
                  repeat: isHovered ? 0 : Infinity,
                  ease: 'easeInOut',
                }
          }
          className="absolute -inset-3 rounded-full bg-gradient-to-tr from-indigo-500/50 via-purple-500/40 to-cyan-400/45 blur-2xl -z-10 pointer-events-none"
        />

        {/* Shared gentle float wrapper so portrait border and orbiting icons stay aligned */}
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  y: [0, -8, 0],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 4.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          className="relative"
        >
          {/* Subtle glowing outer border ring */}
          <div
            aria-hidden="true"
            className="absolute -inset-0.5 rounded-full border border-indigo-400/35 dark:border-cyan-400/30 pointer-events-none"
          />

          {/* Interactive 3D circular portrait frame */}
          <motion.div
            data-testid="profile-photo-frame"
            style={
              shouldReduceMotion
                ? undefined
                : {
                    rotateX,
                    rotateY,
                    boxShadow: isHovered ? dynamicShadow : undefined,
                    transformStyle: 'preserve-3d',
                  }
            }
            className="relative aspect-square rounded-full overflow-hidden border-2 border-indigo-400/50 dark:border-indigo-400/40 bg-slate-900 shadow-premium transition-colors duration-300 group-hover:border-cyan-400/70"
          >
            <img
              src={src}
              alt={alt}
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              loading="eager"
              draggable={false}
            />

            {/* Dynamic pointer-driven specular lighting */}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                style={{ background: sheenBackground }}
                animate={{ opacity: isHovered ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 pointer-events-none"
              />
            )}

            {/* Subtle edge vignette */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-white/10 opacity-60 pointer-events-none"
            />
          </motion.div>

          {/* Circular rotating orbit of verified technology icons along the circular photo border */}
          <motion.div
            aria-hidden="true"
            data-testid="tech-orbit-ring"
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    rotate: [0, 360],
                  }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    duration: 16,
                    repeat: Infinity,
                    ease: 'linear',
                  }
            }
            className="absolute inset-0 z-10 pointer-events-none"
          >
            {VERIFIED_TECH_BADGES.map((badge) => (
              <div
                key={badge.name}
                className={`absolute ${badge.positionClass}`}
              >
                <motion.div
                  title={badge.name}
                  aria-label={badge.name}
                  data-testid="floating-tech-badge"
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          rotate: [0, 360],
                        }
                  }
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : {
                          duration: badge.spinDuration,
                          repeat: Infinity,
                          ease: 'linear',
                        }
                  }
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 dark:bg-dark-card/95 backdrop-blur-md border ${badge.accentClass} flex items-center justify-center`}
                >
                  {badge.icon}
                </motion.div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
