/**
 * Curated interests list - shorter labels for better mobile rhythm
 * Optimized for organic wrapping on all screen sizes
 */
export const INTERESTS = [
  "AI",
  "Coding",
  "Hackathons",
  "Startups",
  "Music",
  "Gaming",
  "Design",
  "Photography",
  "Sports",
  "Fitness",
  "Content",
  "Web Dev",
  "Cybersec",
  "Anime",
  "Movies",
  "UI/UX",
] as const;

export type Interest = typeof INTERESTS[number];

export function isValidInterest(value: string): value is Interest {
  return INTERESTS.includes(value as Interest);
}

export function filterValidInterests(interests: string[]): Interest[] {
  return interests.filter(isValidInterest);
}
