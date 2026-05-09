import { INTERESTS } from "@/lib/interests";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { InterestChip } from "./InterestChip";

interface InterestSelectorProps {
  selected: string[];
  onChange: (interests: string[]) => void;
  disabled?: boolean;
  minRequired?: number;
  variant?: "edit" | "onboarding";
}

export function InterestSelector({
  selected,
  onChange,
  disabled = false,
  minRequired = 0,
  variant = "edit",
}: InterestSelectorProps) {
  const toggleInterest = (interest: string) => {
    if (disabled) return;
    onChange(
      selected.includes(interest)
        ? selected.filter((i) => i !== interest)
        : [...selected, interest]
    );
  };

  const selectedCount = selected.length;
  const isMinMet = selectedCount >= minRequired;

  return (
    <div className="w-full space-y-5">
      {/* Header - only show for onboarding with minRequired */}
      {minRequired > 0 && variant === "onboarding" && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-semibold text-foreground">
              Pick your interests
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Help us personalize your experience
            </p>
          </div>
          <motion.div
            animate={{
              scale: selectedCount > 0 ? 1 : 0.9,
            }}
            className={cn(
              "flex items-center justify-center h-11 w-11 sm:h-12 sm:w-12 rounded-lg font-semibold text-xs sm:text-sm transition-all",
              selectedCount >= minRequired
                ? "bg-gradient-to-br from-green-500/20 to-green-500/10 text-green-600 border border-green-500/30"
                : "bg-muted text-muted-foreground border border-border/30"
            )}
          >
            {selectedCount}
          </motion.div>
        </motion.div>
      )}

      {/* Interest chips - organic wrapping flex layout */}
      <div className="space-y-4">
        <motion.div
          layout
          className="flex flex-wrap gap-2 sm:gap-2.5"
        >
          <AnimatePresence mode="popLayout">
            {INTERESTS.map((interest, index) => {
              const isSelected = selected.includes(interest);
              return (
                <motion.div
                  key={interest}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 25,
                    delay: index * 0.015,
                  }}
                >
                  <InterestChip
                    interest={interest}
                    isSelected={isSelected}
                    onClick={() => toggleInterest(interest)}
                    disabled={disabled}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Selected interests preview - only in edit variant */}
        {variant === "edit" && (
          <AnimatePresence>
            {selectedCount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: 10 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 30 }}
                className="pt-3 mt-3 border-t border-border/40"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-rose-500 flex-shrink-0" />
                    <p className="text-xs font-medium text-foreground">
                      {selectedCount} selected
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <AnimatePresence mode="popLayout">
                      {selected.map((interest, i) => (
                        <motion.button
                          type="button"
                          key={interest}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 30,
                            delay: i * 0.02,
                          }}
                          onClick={() => toggleInterest(interest)}
                          disabled={disabled}
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium",
                            "bg-purple-500/15 border border-purple-500/25 text-purple-700 dark:text-purple-300",
                            "hover:bg-purple-500/20 hover:border-purple-500/35",
                            "transition-all duration-200",
                            disabled && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          <span className="truncate">{interest}</span>
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-purple-500 text-xs"
                          >
                            ✕
                          </motion.span>
                        </motion.button>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Empty state - only for edit variant */}
        {variant === "edit" && selectedCount === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-dashed border-border/30 bg-muted/20 p-4 text-center space-y-2"
          >
            <Sparkles className="h-6 w-6 text-muted-foreground/40 mx-auto" />
            <p className="text-xs sm:text-sm text-muted-foreground">
              No interests selected yet
            </p>
          </motion.div>
        )}

        {/* Validation - only show on onboarding when not met */}
        {minRequired > 0 && !isMinMet && selectedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20"
          >
            <div className="h-2 w-2 rounded-full bg-amber-500 flex-shrink-0 animate-pulse" />
            <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
              Select {minRequired - selectedCount} more
            </p>
          </motion.div>
        )}

        {/* Success - only on onboarding when met */}
        {minRequired > 0 && isMinMet && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20"
          >
            <div className="h-2 w-2 rounded-full bg-green-500 flex-shrink-0" />
            <p className="text-xs text-green-700 dark:text-green-300 font-medium">
              Perfect! Ready to continue
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
