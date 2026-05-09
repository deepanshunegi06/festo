import { User } from "@/lib/store";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader, AlertCircle } from "lucide-react";
import { InterestSelector } from "./InterestSelector";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface EditProfileModalProps {
  user: User | null;
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
  onSave: (data: Partial<User>) => Promise<boolean>;
}

export function EditProfileModal({
  user,
  isOpen,
  isLoading = false,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const { addToast } = useToastStore();

  const [formData, setFormData] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    college: user?.college || "",
    branch: user?.branch || "",
    graduationYear: user?.graduationYear?.toString() || "",
    interests: user?.interests || [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts editing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (formData.bio && formData.bio.length > 150) {
      newErrors.bio = "Bio must be 150 characters or less";
    }

    if (
      formData.graduationYear &&
      (parseInt(formData.graduationYear) < 2000 ||
        parseInt(formData.graduationYear) > 2100)
    ) {
      newErrors.graduationYear = "Invalid graduation year";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      addToast("error", "Please fix the errors above");
      return;
    }

    setIsSubmitting(true);

    const submitData: Partial<User> = {
      name: formData.name,
      bio: formData.bio,
      college: formData.college,
      branch: formData.branch,
      graduationYear: formData.graduationYear
        ? parseInt(formData.graduationYear)
        : undefined,
      interests: formData.interests,
    };

    try {
      const success = await onSave(submitData);

      setIsSubmitting(false);

      if (success) {
        addToast("success", "Profile updated successfully!");
        onClose();
      } else {
        addToast("error", "Failed to save profile");
      }
    } catch (error) {
      setIsSubmitting(false);
      addToast("error", "An error occurred while saving");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl glass p-6 md:p-8 z-50 border border-border/50"
          >
            {/* Header */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex items-center justify-between mb-6 pb-4 border-b border-border/30"
            >
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground">
                  Edit Profile
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Update your information anytime
                </p>
              </div>
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-full p-2 hover:bg-background/80 transition-colors disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </motion.div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Your name"
                  className={cn(
                    "w-full rounded-xl border bg-background/50 px-4 py-3 text-foreground placeholder:text-muted-foreground transition-all",
                    "focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    errors.name ? "border-red-500/50" : "border-border/50"
                  )}
                  required
                />
                {errors.name && (
                  <p className="text-xs text-red-600/80 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.name}
                  </p>
                )}
              </motion.div>

              {/* Bio */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Tell us about yourself..."
                  className={cn(
                    "w-full rounded-xl border bg-background/50 px-4 py-3 text-foreground placeholder:text-muted-foreground transition-all resize-none",
                    "focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    errors.bio ? "border-red-500/50" : "border-border/50"
                  )}
                  rows={3}
                  maxLength={150}
                />
                <div className="flex items-center justify-between mt-2">
                  {errors.bio && (
                    <p className="text-xs text-red-600/80 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.bio}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground ml-auto">
                    {formData.bio.length}/150
                  </p>
                </div>
              </motion.div>

              {/* College & Branch */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    College
                  </label>
                  <input
                    type="text"
                    value={formData.college}
                    onChange={(e) => handleChange("college", e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Your college"
                    className={cn(
                      "w-full rounded-xl border bg-background/50 px-4 py-3 text-foreground placeholder:text-muted-foreground transition-all",
                      "focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10",
                      "disabled:opacity-50 disabled:cursor-not-allowed border-border/50"
                    )}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Branch/Degree
                  </label>
                  <input
                    type="text"
                    value={formData.branch}
                    onChange={(e) => handleChange("branch", e.target.value)}
                    disabled={isSubmitting}
                    placeholder="e.g., CSE, ECE, MBA"
                    className={cn(
                      "w-full rounded-xl border bg-background/50 px-4 py-3 text-foreground placeholder:text-muted-foreground transition-all",
                      "focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10",
                      "disabled:opacity-50 disabled:cursor-not-allowed border-border/50"
                    )}
                  />
                </div>
              </motion.div>

              {/* Graduation Year */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Graduation Year
                </label>
                <input
                  type="number"
                  value={formData.graduationYear}
                  onChange={(e) =>
                    handleChange("graduationYear", e.target.value)
                  }
                  disabled={isSubmitting}
                  placeholder="e.g., 2025"
                  min="2000"
                  max="2100"
                  className={cn(
                    "w-full rounded-xl border bg-background/50 px-4 py-3 text-foreground placeholder:text-muted-foreground transition-all",
                    "focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    errors.graduationYear ? "border-red-500/50" : "border-border/50"
                  )}
                />
                {errors.graduationYear && (
                  <p className="text-xs text-red-600/80 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.graduationYear}
                  </p>
                )}
              </motion.div>

              {/* Interests */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <label className="text-sm font-medium text-foreground mb-3 block">
                  Interests
                </label>
                <InterestSelector
                  selected={formData.interests}
                  onChange={(interests) =>
                    handleChange("interests", interests)
                  }
                  disabled={isSubmitting}
                  variant="edit"
                />
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex gap-3 pt-6 border-t border-border/30"
              >
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className={cn(
                    "flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    "border border-border/50 bg-background/50 text-foreground",
                    "hover:bg-background/80 disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    "bg-primary text-primary-foreground",
                    "hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </motion.div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
