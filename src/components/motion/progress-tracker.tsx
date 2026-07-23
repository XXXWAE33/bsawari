"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Truck } from "lucide-react";

import { EASE_LUXE } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type ProgressTrackerProps = {
  steps: string[];
  /** Index of the current step (0-based). steps.length - 1 = delivered. */
  currentStep: number;
  className?: string;
};

/**
 * Animated delivery progress: a line that fills to the current step with a
 * travelling truck marker, nodes that pop in as they complete.
 */
export function ProgressTracker({
  steps,
  currentStep,
  className,
}: ProgressTrackerProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(currentStep, steps.length - 1));
  const progress = steps.length > 1 ? clamped / (steps.length - 1) : 1;
  const delivered = clamped === steps.length - 1;

  return (
    <div className={cn("w-full", className)} role="group" aria-label="Delivery progress">
      <div className="relative px-3 pt-6 pb-2">
        {/* base line */}
        <div className="absolute top-1/2 right-3 left-3 h-px -translate-y-3 bg-border" />

        {/* animated fill */}
        <motion.div
          className="absolute top-1/2 left-3 h-[2px] origin-left -translate-y-3 rounded-full bg-brand"
          style={{ right: 12 }}
          initial={{ scaleX: reduceMotion ? progress : 0 }}
          animate={{ scaleX: progress }}
          transition={{ duration: reduceMotion ? 0 : 1.4, ease: EASE_LUXE }}
        />

        {/* travelling truck marker */}
        {!delivered && (
          <motion.div
            className="absolute top-1/2 z-10 -translate-y-1/2"
            initial={{ left: reduceMotion ? `${progress * 100}%` : "0%" }}
            animate={{ left: `${progress * 100}%` }}
            transition={{ duration: reduceMotion ? 0 : 1.4, ease: EASE_LUXE }}
            style={{ marginTop: -12 }}
            aria-hidden
          >
            <div className="flex size-7 -translate-x-1/2 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-lift">
              <Truck className="size-4" />
            </div>
          </motion.div>
        )}

        {/* nodes */}
        <div className="relative flex justify-between">
          {steps.map((step, i) => {
            const done = i < clamped || delivered;
            const active = i === clamped;
            return (
              <div key={step} className="flex flex-col items-center">
                <div className="relative">
                  {active && !reduceMotion && (
                    <span
                      className="absolute inset-0 animate-pulse-ring rounded-full bg-brand/40"
                      aria-hidden
                    />
                  )}
                  <motion.div
                    className={cn(
                      "relative z-10 flex size-5 items-center justify-center rounded-full border-2 bg-background transition-colors",
                      done
                        ? "border-brand bg-brand text-brand-foreground"
                        : active
                          ? "border-brand"
                          : "border-border",
                    )}
                    initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      duration: 0.4,
                      ease: EASE_LUXE,
                      delay: reduceMotion ? 0 : 0.15 * i,
                    }}
                  >
                    {done && <Check className="size-3" aria-hidden />}
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* labels */}
      <div className="flex justify-between gap-1 px-1">
        {steps.map((step, i) => (
          <span
            key={step}
            className={cn(
              "max-w-20 text-center text-[0.7rem] leading-tight tracking-wide",
              i <= clamped ? "font-medium text-foreground" : "text-muted-foreground",
            )}
            aria-current={i === clamped ? "step" : undefined}
          >
            {step}
          </span>
        ))}
      </div>
    </div>
  );
}
