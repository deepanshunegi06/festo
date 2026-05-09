import { createFileRoute } from "@tanstack/react-router";
import { ScanLine, Zap } from "lucide-react";
import { motion } from "framer-motion";

export const Route = createFileRoute("/workspace/$org/scan")({ component: Page });

function Page() {
  return (
    <div className="max-w-md mx-auto space-y-5">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Scan tickets</h1>
      <div className="relative aspect-square rounded-3xl glass-strong overflow-hidden">
        <div className="absolute inset-0 bg-aurora opacity-40" />
        <motion.div initial={{ y: -200 }} animate={{ y: 200 }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", repeatType: "reverse" }}
          className="absolute inset-x-8 h-1 rounded-full bg-gradient-primary shadow-glow" />
        <div className="absolute inset-6 border-2 border-primary/40 rounded-2xl" />
        <div className="absolute inset-0 grid place-items-center">
          <ScanLine className="h-10 w-10 text-primary/70" />
        </div>
      </div>
      <div className="rounded-2xl glass p-4 text-sm flex items-center gap-3">
        <Zap className="h-4 w-4 text-success" />
        <div>Last scan: <span className="font-medium">NX7-VIP-8842</span> · Diya M.</div>
      </div>
    </div>
  );
}
