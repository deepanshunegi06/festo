import { User } from "@/lib/store";
import { Link } from "@tanstack/react-router";
import { Settings, Mail } from "lucide-react";
import { motion } from "framer-motion";

interface ProfileHeaderProps {
  user: User | null;
  onEditClick: () => void;
  isLoading?: boolean;
}

export function ProfileHeader({
  user,
  onEditClick,
  isLoading = false,
}: ProfileHeaderProps) {
  if (!user || isLoading) {
    return (
      <div className="relative overflow-hidden rounded-3xl glass p-6 md:p-10 noise animate-pulse">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="h-24 w-24 rounded-2xl bg-muted" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-8 w-48 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
  });

  const avatarUrl = user.avatar || `https://api.dicebear.com/9.x/glass/svg?seed=${user.email}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl glass p-6 md:p-10 noise"
    >
      <div className="absolute inset-0 bg-aurora opacity-40" />
      <div className="relative flex flex-col md:flex-row md:items-center gap-6">
        {/* Avatar */}
        <motion.img
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
          src={avatarUrl}
          alt={user.name}
          className="h-24 w-24 rounded-2xl border border-border object-cover shadow-lg"
        />

        {/* Info */}
        <div className="flex-1 space-y-2">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
          >
            Member since {joinedDate}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-foreground">
              {user.name}
            </h1>
            {user.username && (
              <p className="text-sm text-muted-foreground/70 mt-1">
                @{user.username}
              </p>
            )}
          </motion.div>

          {/* Bio */}
          {user.bio && user.bio.trim() && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-sm text-muted-foreground/80 max-w-md"
            >
              {user.bio}
            </motion.p>
          )}

          {/* Quick Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="flex flex-wrap gap-3 pt-2 text-sm text-muted-foreground"
          >
            {user.college && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                {user.college}
                {user.graduationYear && ` · '${user.graduationYear.toString().slice(-2)}`}
              </span>
            )}
            {user.city && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                {user.city}
              </span>
            )}
            {user.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                {user.email}
              </span>
            )}
          </motion.div>
        </div>

        {/* Edit Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          onClick={onEditClick}
          className="inline-flex items-center gap-2 rounded-full glass-strong px-4 py-2 text-sm font-medium hover:bg-background/80 transition-colors"
        >
          <Settings className="h-4 w-4" />
          Edit
        </motion.button>
      </div>
    </motion.div>
  );
}
