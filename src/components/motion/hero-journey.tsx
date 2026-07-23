"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";

/**
 * The signature hero animation: a stylised freight route drawn across an
 * abstract map. The route line draws in once, then a truck marker travels
 * the path on a loop. Pickup and drop-off nodes pulse softly.
 *
 * Performance: SVG + transform/opacity only. The marker uses CSS motion
 * path (offset-path), GPU-composited. Degrades to a static scene under
 * prefers-reduced-motion.
 */

const ROUTE =
  "M 70 350 C 230 210, 360 430, 560 300 C 720 195, 800 340, 950 250 S 1100 170, 1130 185";

export function HeroJourney({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn("relative w-full select-none", className)} aria-hidden>
      <svg
        viewBox="0 0 1200 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
      >
        {/* faint cartographic grid */}
        <g stroke="currentColor" strokeWidth="1" opacity="0.06">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`v${i}`} x1={(i + 1) * 100} y1="0" x2={(i + 1) * 100} y2="480" />
          ))}
          {Array.from({ length: 4 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={(i + 1) * 100} x2="1200" y2={(i + 1) * 100} />
          ))}
        </g>

        {/* abstract landmasses */}
        <path
          d="M -40 420 C 140 380, 260 470, 420 440 C 560 415, 600 480, 760 470 L 760 520 L -40 520 Z"
          fill="currentColor"
          opacity="0.05"
        />
        <path
          d="M 880 60 C 990 30, 1130 70, 1240 40 L 1240 -20 L 880 -20 Z"
          fill="currentColor"
          opacity="0.05"
        />

        {/* gold dashed underlay — the "planned" route */}
        <path
          d={ROUTE}
          stroke="var(--gold)"
          strokeWidth="1.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* emerald route draws itself in */}
        <motion.path
          d={ROUTE}
          stroke="var(--brand)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: reduceMotion ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
        />

        {/* waypoints along the route */}
        {[
          [560, 300],
          [950, 250],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="var(--gold)" opacity="0.9" />
        ))}

        {/* pickup node — pulsing rings */}
        <g>
          {!reduceMotion && (
            <>
              <motion.circle
                cx="70"
                cy="350"
                r="10"
                stroke="var(--brand)"
                strokeWidth="1.5"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 2.4, ease: "easeOut", repeat: Infinity }}
                style={{ transformOrigin: "70px 350px" }}
              />
              <motion.circle
                cx="70"
                cy="350"
                r="10"
                stroke="var(--brand)"
                strokeWidth="1.5"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{
                  duration: 2.4,
                  ease: "easeOut",
                  repeat: Infinity,
                  delay: 1.2,
                }}
                style={{ transformOrigin: "70px 350px" }}
              />
            </>
          )}
          <circle cx="70" cy="350" r="7" fill="var(--brand)" />
          <circle cx="70" cy="350" r="2.5" fill="var(--background)" />
        </g>

        {/* drop-off pin */}
        <g>
          {!reduceMotion && (
            <motion.circle
              cx="1130"
              cy="185"
              r="10"
              stroke="var(--gold)"
              strokeWidth="1.5"
              initial={{ scale: 0.6, opacity: 0.8 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{
                duration: 2.4,
                ease: "easeOut",
                repeat: Infinity,
                delay: 0.6,
              }}
              style={{ transformOrigin: "1130px 185px" }}
            />
          )}
          <path
            d="M 1130 165 c -8 0 -14 6 -14 14 c 0 10 14 24 14 24 c 0 0 14 -14 14 -24 c 0 -8 -6 -14 -14 -14 Z"
            fill="var(--gold)"
          />
          <circle cx="1130" cy="179" r="4.5" fill="var(--background)" />
        </g>

        {/* warehouse glyph near the midpoint */}
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.5"
          transform="translate(530, 330)"
        >
          <path d="M 2 26 L 2 12 L 16 4 L 30 12 L 30 26" />
          <rect x="9" y="16" width="6" height="6" />
          <rect x="18" y="16" width="6" height="6" />
        </g>

        {/* floating parcels — slow vertical drift */}
        <g className="animate-float" style={{ animationDelay: "0s" }}>
          <g
            stroke="var(--gold)"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.75"
            transform="translate(300, 120)"
          >
            <path d="M 12 0 L 24 6 L 24 18 L 12 24 L 0 18 L 0 6 Z" fill="none" />
            <path d="M 0 6 L 12 12 L 24 6" />
            <line x1="12" y1="12" x2="12" y2="24" />
          </g>
        </g>
        <g className="animate-float" style={{ animationDelay: "-3.5s" }}>
          <g
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.35"
            transform="translate(820, 90) scale(0.8)"
          >
            <path d="M 12 0 L 24 6 L 24 18 L 12 24 L 0 18 L 0 6 Z" fill="none" />
            <path d="M 0 6 L 12 12 L 24 6" />
            <line x1="12" y1="12" x2="12" y2="24" />
          </g>
        </g>

        {/* travelling truck marker — pure CSS motion path, GPU-composited */}
        <g
          className={reduceMotion ? undefined : "animate-journey"}
          style={{
            offsetPath: `path("${ROUTE}")`,
            offsetRotate: "0deg",
            offsetDistance: reduceMotion ? "55%" : "0%",
          }}
        >
          <circle r="15" fill="var(--brand)" opacity="0.18" />
          <circle r="10" fill="var(--background)" stroke="var(--brand)" strokeWidth="1.5" />
          {/* compact truck glyph */}
          <g transform="translate(-5.5, -4.5) scale(0.45)">
            <rect x="0" y="3" width="14" height="10" rx="1" fill="var(--brand)" />
            <path d="M 14 6 L 19 6 L 23 10 L 23 13 L 14 13 Z" fill="var(--brand)" />
            <circle cx="5" cy="15" r="2.4" fill="var(--brand)" />
            <circle cx="19" cy="15" r="2.4" fill="var(--brand)" />
          </g>
        </g>
      </svg>
    </div>
  );
}
