import { User } from "@/lib/store";
import { motion } from "framer-motion";
import { Sparkles, Camera, Edit3, BookOpen, Heart, ChevronRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface ProfileCompletionProps {
  user: User | null;
}

interface CompletionItem {
  key: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  completed: boolean;
}

const iconMap: Record<string, React.ReactNode> = {
  camera: <Camera className="h-4 w-4" />,
  "edit-3": <Edit3 className="h-4 w-4" />,
  "book-open": <BookOpen className="h-4 w-4" />,
  heart: <Heart className="h-4 w-4" />,
};

const getCompletionItems = (user: User): CompletionItem[] => [
  {
    key: "avatar",
    label: "Add a photo",
    description: "Make your profile stand out",
    icon: iconMap.camera,
    completed: user.avatarCompleted || !!user.avatarUrl || !!user.avatar,
  },
  {
    key: "bio",
    label: "Write a bio",
    description: "Tell others about yourself",
    icon: iconMap["edit-3"],
    completed: user.bioCompleted || (!!user.bio && user.bio.trim().length > 0),
  },
  {
    key: "interests",
    label: "Select interests",
    description: "Personalize your feed",
    icon: iconMap.heart,
    completed: user.interestsCompleted || (!!user.interests && user.interests.length > 0),
  },
  {
    key: "college",
    label: "Add your college",
    description: "Get campus-specific events",
    icon: iconMap["book-open"],
    completed: user.collegeCompleted || !!user.college,
  },
];

export function ProfileCompletion({ user }: ProfileCompletionProps) {
  const navigate = useNavigate();

  if (!user) return null;

  const completionItems = getCompletionItems(user);
  const completedCount = completionItems.filter((item) => item.completed).length;
  const totalCount = completionItems.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const isComplete = percentage === 100;

  const incompleteItems = completionItems.filter((item) => !item.completed);

  const handleCardClick = () => {
    console.log("[ProfileCompletion] Card clicked - navigating to /profile/settings");
    navigate({ to: "/profile/settings" });
  };

  return (
    <div className="space-y-5">
      {/* Progress Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl glass border border-border/50 p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center",
              isComplete ? "bg-green-500/20" : "bg-primary/10"
            )}>
              <Sparkles className={cn(
                "h-4 w-4",
                isComplete ? "text-green-500" : "text-primary"
              )} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Profile Strength
              </p>
              <p className="text-xs text-muted-foreground">
                {isComplete ? "Fully complete!" : `${completedCount} of ${totalCount} done`}
              </p>
            </div>
          </div>
          <motion.div
            animate={{ scale: isComplete ? 1.1 : 1 }}
            className="text-right"
          >
            <p className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {percentage}%
            </p>
          </motion.div>
        </div>

        <div className="relative h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className={cn(
              "absolute inset-y-0 left-0 rounded-full",
              isComplete
                ? "bg-gradient-to-r from-green-500 to-emerald-500"
                : "bg-gradient-to-r from-primary to-cyan-500"
            )}
          />
        </div>
      </motion.div>

      {/* Completion Actions */}
      {!isComplete && incompleteItems.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
            Complete your profile
          </p>

          <div className="grid gap-2">
            {incompleteItems.map((item, i) => (
              <motion.button
                key={item.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 + 0.3 }}
                onClick={handleCardClick}
                className={cn(
                  "group flex items-center gap-3 rounded-xl p-3.5",
                  "bg-background/40 border border-border/30",
                  "hover:border-primary/50 hover:bg-background/80",
                  "active:scale-95 active:bg-primary/10",
                  "transition-all duration-200 text-left cursor-pointer",
                  "touch-manipulation"
                )}
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Success State */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-transparent border border-green-500/20 p-6 text-center"
        >
          <motion.p
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-3xl mb-2"
          >
            ✨
          </motion.p>
          <p className="text-sm font-semibold text-green-600 dark:text-green-400">
            Profile complete!
          </p>
          <p className="text-xs text-green-600/70 dark:text-green-400/70 mt-1">
            You're all set to discover amazing events
          </p>
        </motion.div>
      )}
    </div>
  );
}
