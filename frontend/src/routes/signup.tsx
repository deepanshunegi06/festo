import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuth } from "@/hooks/useAuth";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { Mail, Lock, User, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create account — Passport" }] }),
  component: Signup,
});

function Signup() {
   const navigate = useNavigate();
   const { signup, isLoading, error } = useAuth();
   const { handleGoogleAuth, isLoading: isGoogleLoading, error: googleError, setError: setGoogleError } = useGoogleAuth();
   const [formData, setFormData] = useState({
     name: "",
     email: "",
     password: "",
     confirmPassword: "",
   });
   const [validationError, setValidationError] = useState<string | null>(null);
   const nameRef = useRef<HTMLInputElement>(null);

   console.log("[signup] Mounted - isLoading:", isLoading, "error:", error);

   useEffect(() => {
     nameRef.current?.focus();
   }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError(null);
  };

   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setValidationError(null);

     if (!formData.name.trim()) {
       setValidationError("Full name is required");
       nameRef.current?.focus();
       return;
     }
     if (!formData.email.trim()) {
       setValidationError("Email is required");
       return;
     }
     if (!formData.email.includes("@")) {
       setValidationError("Please enter a valid email");
       return;
     }
     if (formData.password.length < 8) {
       setValidationError("Password must be at least 8 characters");
       return;
     }
     if (formData.password !== formData.confirmPassword) {
       setValidationError("Passwords do not match");
       return;
     }

     console.log("[signup] Submitting form - email:", formData.email);
     const success = await signup(formData.email, formData.password, formData.name);
     console.log("[signup] Signup result - success:", success);
     if (success) {
       console.log("[signup] Navigating to /verify");
       navigate({ to: "/verify", search: { email: formData.email } });
     }
   };

  let displayError = validationError || googleError || error;
  if (error && error.includes("Email already")) {
    displayError = (
      <div className="space-y-1">
        <p className="font-medium">Account already exists</p>
        <p className="text-sm opacity-80">Try logging in with this email instead</p>
        <Link
          to="/login"
          className="block mt-2 underline hover:opacity-80 font-medium"
        >
          Go to login →
        </Link>
      </div>
    );
  }

   const isSubmitting = isLoading;

   console.log("[signup] Rendering - displayError:", displayError, "isSubmitting:", isSubmitting);

   return (
     <AuthShell
      title="Make it official."
      subtitle="Create your Passport account."
      footer={
        <>
          Already have one?{" "}
          <Link to="/login" className="text-foreground hover:text-primary">
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={isGoogleLoading || isSubmitting}
          className={cn(
            "w-full flex items-center justify-center gap-2.5 rounded-xl py-2.5 text-sm font-medium transition-all duration-200",
            "border border-border/50",
            isGoogleLoading || isSubmitting
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "glass-strong hover:bg-secondary hover:border-border"
          )}
        >
          {isGoogleLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="h-4 w-4" />
              </motion.div>
              Connecting...
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </>
          )}
        </button>
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex-1 h-px bg-border/50" />
        <span>or</span>
        <div className="flex-1 h-px bg-border/50" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3"
          >
            <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-600">{displayError}</div>
          </motion.div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Full name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              ref={nameRef}
              name="name"
              type="text"
              value={formData.name}
              onChange={handleInputChange}
              disabled={isSubmitting}
              placeholder="Aarav Sharma"
              className="w-full rounded-xl bg-background/60 border border-border/50 pl-9 pr-3.5 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={isSubmitting}
              placeholder="your@email.com"
              className="w-full rounded-xl bg-background/60 border border-border/50 pl-9 pr-3.5 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={isSubmitting}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              className="w-full rounded-xl bg-background/60 border border-border/50 pl-9 pr-3.5 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Confirm password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              disabled={isSubmitting}
              placeholder="Re-enter password"
              autoComplete="new-password"
              className="w-full rounded-xl bg-background/60 border border-border/50 pl-9 pr-3.5 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all duration-200",
            isSubmitting
              ? "bg-primary/50 text-primary-foreground/50 cursor-not-allowed"
              : "bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90"
          )}
        >
          {isSubmitting ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="h-4 w-4" />
              </motion.div>
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </button>

        <p className="text-[11px] text-muted-foreground text-center">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </form>
    </AuthShell>
  );
}
