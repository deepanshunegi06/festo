import { motion, AnimatePresence } from "framer-motion";
import { X, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "@/lib/store";
import {
  calculateProfileCompletion,
  getCompletionMessage,
} from "@/lib/profileCompletion";

interface ProfileCompletionBannerProps {
  onDismiss?: () => void;
}

export function ProfileCompletionBanner({ onDismiss }: ProfileCompletionBannerProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [isDismissed, setIsDismissed] = useState(false);

  const status = calculateProfileCompletion(user);
  const message = getCompletionMessage(user);

  // Auto-dismiss if profile is complete
  useEffect(() => {
    if (status.isComplete) {
      setIsDismissed(true);
      onDismiss?.();
    }
  }, [status.isComplete, onDismiss]);

  if (isDismissed || !user || status.isComplete) {
    return null;
  }

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="sticky top-0 z-40 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border-b border-blue-500/20 backdrop-blur-sm cursor-pointer hover:bg-gradient-to-r hover:from-blue-500/15 hover:via-purple-500/15 hover:to-pink-500/15 transition"
        onClick={() => navigate({ to: "/profile/settings" })}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {message}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 max-w-xs bg-background/40 rounded-full h-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${status.percentage}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {status.percentage}% complete
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsDismissed(true);
              }}
              className="p-1.5 text-muted-foreground hover:text-foreground transition rounded-lg hover:bg-background/20 flex-shrink-0"
              aria-label="Dismiss profile completion banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
