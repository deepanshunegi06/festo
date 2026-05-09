import { User } from "@/lib/store";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface InterestsDisplayProps {
  user: User | null;
  isLoading?: boolean;
}

export function InterestsDisplay({ user, isLoading = false }: InterestsDisplayProps) {
  if (!user || isLoading) {
    return (
      <section className="mt-12 space-y-4">
        <h2 className="font-display text-2xl font-semibold">Interests</h2>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 w-24 bg-muted rounded-full animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!user.interests || user.interests.length === 0) {
    return (
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold mb-4">Interests</h2>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl glass-strong border border-dashed border-border/50 p-8 text-center space-y-3"
        >
          <Sparkles className="h-12 w-12 text-muted-foreground/30 mx-auto" />
          <div>
            <p className="text-sm font-medium text-foreground">
              No interests added yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Edit your profile to personalize your feed
            </p>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-semibold mb-5">Interests</h2>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-3 auto-rows-max">
        {user.interests.map((interest, i) => (
          <motion.div
            key={interest}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: i * 0.05,
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
          >
            <div className="relative group rounded-full px-4 py-2.5 md:px-5 md:py-3 text-sm font-medium bg-gradient-to-r from-primary/15 to-primary/10 border border-primary/30 text-foreground shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20 transition-all duration-200 overflow-hidden">
              {/* Animated glow background */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Content */}
              <span className="relative flex items-center justify-center">{interest}</span>

              {/* Subtle shine effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
