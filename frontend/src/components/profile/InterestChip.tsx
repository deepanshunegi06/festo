import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface InterestChipProps {
  interest: string;
  isSelected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function InterestChip({
  interest,
  isSelected,
  onClick,
  disabled = false,
}: InterestChipProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (!disabled) {
      onClick();
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={!disabled ? { scale: 1.05, y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      className={cn(
        "relative inline-flex items-center justify-center gap-1.5",
        "px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs sm:text-sm font-medium",
        "rounded-lg border transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2",
        isSelected
          ? [
              "bg-gradient-to-br from-purple-500/30 via-cyan-500/20 to-purple-500/10",
              "border-purple-500/40 text-foreground",
              "shadow-lg shadow-purple-500/15",
              "ring-1 ring-purple-400/30 ring-inset",
            ]
          : [
              "bg-background/60 border-border/40 text-muted-foreground",
              "hover:bg-background/80 hover:border-border/60 hover:text-foreground",
              "hover:shadow-sm hover:shadow-primary/5",
            ],
        disabled && "cursor-not-allowed opacity-50 pointer-events-none"
      )}
    >
      {/* Subtle glow on selected */}
      {isSelected && (
        <motion.div
          layoutId={`chip-glow-${interest}`}
          className="absolute inset-0 rounded-lg bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5 -z-10"
          initial={false}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}

      {/* Animated checkmark */}
      <motion.div
        initial={false}
        animate={isSelected ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 40 }}
        className="flex-shrink-0"
      >
        <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-500" strokeWidth={3} />
      </motion.div>

      {/* Label */}
      <span className="truncate leading-tight">{interest}</span>
    </motion.button>
  );
}
