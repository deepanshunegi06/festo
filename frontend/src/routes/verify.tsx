import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth/AuthShell";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/verify")({
  head: () => ({ meta: [{ title: "Verify — Passport" }] }),
  component: Verify,
});

interface VerifySearch {
  email?: string;
}

function Verify() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/verify" }) as VerifySearch;
  const email = search.email || "";

  const { verifyOTP, resendOTP, isLoading, error } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleChange = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const next = [...otp];
    next[i] = v;
    setOtp(next);
    setLocalError(null);

    if (v && i < 5) {
      refs.current[i + 1]?.focus();
    }

    if (v && i === 5) {
      const code = [...next].join("");
      if (code.length === 6) {
        handleVerify(code);
      }
    }
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

   const handleVerify = async (code?: string) => {
     const otpCode = code || otp.join("");
     if (otpCode.length !== 6) {
       setLocalError("Please enter the complete 6-digit code");
       return;
     }

     setIsVerifying(true);
     setLocalError(null);

     const success = await verifyOTP(email, otpCode);

     setIsVerifying(false);

     if (success) {
       console.log("[verify] OTP verified, redirecting to home");
       navigate({ to: "/" });
     }
   };

  const handleResend = async () => {
    if (cooldown > 0) return;

    setLocalError(null);
    setResendSuccess(false);

    const success = await resendOTP(email);

    if (success) {
      setResendSuccess(true);
      setCooldown(60);
      setOtp(["", "", "", "", "", ""]);
      refs.current[0]?.focus();

      setTimeout(() => setResendSuccess(false), 3000);
    }
  };

  const displayError = localError || error;
  const otpCode = otp.join("");
  const allFilled = otpCode.length === 6;

  return (
    <AuthShell
      title="Check your email."
      subtitle="We sent a verification code to your inbox."
    >
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20"
        >
          <Mail className="h-8 w-8 text-primary" />
        </motion.div>

        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-600"
          >
            {displayError}
          </motion.div>
        )}

        {resendSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl bg-green-500/10 border border-green-500/30 px-4 py-3 text-sm text-green-600"
          >
            New code sent successfully!
          </motion.div>
        )}

        <div>
          <div className="flex justify-between gap-2 sm:gap-3">
            {otp.map((v, i) => (
              <motion.input
                key={i}
                ref={(el) => { refs.current[i] = el; }}
                value={v}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                inputMode="numeric"
                maxLength={1}
                disabled={isLoading || isVerifying}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "h-12 sm:h-14 w-10 sm:w-12 text-center rounded-xl text-lg sm:text-xl font-display font-semibold",
                  "bg-background/60 border transition-all duration-200",
                  "outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/30",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  v ? "border-primary/50 bg-primary/5" : "border-border/50"
                )}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-3">
            Enter the 6-digit code from your email
          </p>
        </div>

        <button
          onClick={() => handleVerify()}
          disabled={!allFilled || isLoading || isVerifying}
          className={cn(
            "w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition-all duration-200",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            allFilled && !isVerifying
              ? "bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90"
              : "bg-muted text-muted-foreground"
          )}
        >
          {isVerifying ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="h-4 w-4" />
              </motion.div>
              Verifying...
            </>
          ) : (
            "Verify & continue"
          )}
        </button>

        <div className="text-center">
          <button
            onClick={handleResend}
            disabled={cooldown > 0 || isLoading}
            className={cn(
              "text-xs transition-all duration-200",
              cooldown > 0
                ? "text-muted-foreground cursor-not-allowed"
                : "text-primary hover:underline"
            )}
          >
            {cooldown > 0 ? (
              <span className="flex items-center gap-1 justify-center">
                <Loader2 className="h-3 w-3 animate-spin" />
                Resend in {cooldown}s
              </span>
            ) : (
              "Didn't get it? Resend code"
            )}
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
