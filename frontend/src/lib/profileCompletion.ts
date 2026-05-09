import { User } from "@/lib/store";

export interface ProfileCompletionStatus {
  percentage: number;
  isComplete: boolean;
  missingFields: string[];
  priority: string[];
}

/**
 * Calculate profile completion percentage and missing fields
 */
export function calculateProfileCompletion(user: User | null): ProfileCompletionStatus {
  if (!user) {
    return {
      percentage: 0,
      isComplete: false,
      missingFields: [
        "city",
        "interests",
        "avatar",
        "bio",
        "college",
      ],
      priority: ["city", "interests"],
    };
  }

  const fields = {
    city: !!user.city,
    interests: user.interests && user.interests.length > 0,
    avatar: !!user.avatarUrl,
    bio: !!user.bio,
    college: !!user.college,
  };

  const completed = Object.values(fields).filter(Boolean).length;
  const total = Object.keys(fields).length;
  const percentage = Math.round((completed / total) * 100);

  const missingFields = Object.entries(fields)
    .filter(([_, completed]) => !completed)
    .map(([field]) => field);

  // Priority order: city, interests first, then optional
  const priority = [];
  if (!user.city) priority.push("city");
  if (user.interests.length === 0) priority.push("interests");
  if (!user.avatar) priority.push("avatar");
  if (!user.bio) priority.push("bio");

  return {
    percentage,
    isComplete: percentage === 100,
    missingFields,
    priority,
  };
}

/**
 * Get a friendly message for profile completion
 */
export function getCompletionMessage(user: User | null): string {
  const status = calculateProfileCompletion(user);

  if (status.isComplete) {
    return "Your profile is all set!";
  }

  if (status.priority.length === 0) {
    return "Almost there! Complete your profile.";
  }

  const first = status.priority[0];
  const messages: Record<string, string> = {
    city: "Add your city",
    interests: "Select your interests",
    avatar: "Upload a profile picture",
    bio: "Write your bio",
    college: "Add your college info",
  };

  return messages[first] || "Complete your profile";
}
