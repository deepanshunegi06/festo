import { Ticket, Heart, Trophy } from "lucide-react";
import { motion } from "framer-motion";

interface ProfileStatsProps {
  tickets: number;
  saved: number;
  attended: number;
  isLoading?: boolean;
}

const stats = [
  { key: "tickets", label: "Tickets", icon: Ticket },
  { key: "saved", label: "Saved", icon: Heart },
  { key: "attended", label: "Attended", icon: Trophy },
];

export function ProfileStats({
  tickets,
  saved,
  attended,
  isLoading = false,
}: ProfileStatsProps) {
  const values = { tickets, saved, attended };

  if (isLoading) {
    return (
      <div className="mt-8 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.key}
            className="rounded-2xl glass-strong p-4 h-24 animate-pulse bg-muted"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-3 gap-3">
      {stats.map((s, i) => (
        <motion.div
          key={s.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 + i * 0.1 }}
          className="rounded-2xl glass-strong p-4 hover:bg-background/60 transition-colors group"
        >
          <s.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          <div className="mt-3 font-display text-2xl font-semibold text-foreground">
            {values[s.key as keyof typeof values]}
          </div>
          <div className="text-xs text-muted-foreground">{s.label}</div>
        </motion.div>
      ))}
    </div>
  );
}
