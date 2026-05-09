export interface ProfileCompletionData {
  avatarUrl?: string;
  bio?: string;
  college?: string;
  username?: string;
  interests?: string[];
}

export interface CompletionItem {
  key: keyof ProfileCompletionData;
  label: string;
  description: string;
  weight: number;
  icon: string;
}

const COMPLETION_ITEMS: CompletionItem[] = [
  {
    key: "avatarUrl",
    label: "Profile Photo",
    description: "Add a photo to personalize your profile",
    weight: 20,
    icon: "camera",
  },
  {
    key: "bio",
    label: "Bio",
    description: "Tell others about yourself",
    weight: 20,
    icon: "edit-3",
  },
  {
    key: "college",
    label: "College",
    description: "Add your college for campus events",
    weight: 20,
    icon: "book-open",
  },
  {
    key: "username",
    label: "Username",
    description: "Choose a unique username",
    weight: 20,
    icon: "at-sign",
  },
  {
    key: "interests",
    label: "Interests",
    description: "Select interests to personalize your feed",
    weight: 20,
    icon: "heart",
  },
];

export function calculateProfileCompletion(data: ProfileCompletionData): {
  percentage: number;
  completedItems: string[];
  pendingItems: CompletionItem[];
} {
  let totalWeight = 0;
  const completedItems: string[] = [];

  for (const item of COMPLETION_ITEMS) {
    const value = data[item.key];

    if (Array.isArray(value)) {
      if (value.length > 0) {
        totalWeight += item.weight;
        completedItems.push(item.key);
      }
    } else if (value && value.trim().length > 0) {
      totalWeight += item.weight;
      completedItems.push(item.key);
    }
  }

  const pendingItems = COMPLETION_ITEMS.filter(
    (item) => !completedItems.includes(item.key)
  );

  return {
    percentage: totalWeight,
    completedItems,
    pendingItems,
  };
}

export function getProfileCompletionItems(data: ProfileCompletionData): {
  items: Array<CompletionItem & { completed: boolean }>;
  totalWeight: number;
  completedWeight: number;
  percentage: number;
} {
  const items = COMPLETION_ITEMS.map((item) => {
    const value = data[item.key];
    let completed = false;

    if (Array.isArray(value)) {
      completed = value.length > 0;
    } else if (value && value.trim().length > 0) {
      completed = true;
    }

    return { ...item, completed };
  });

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const completedWeight = items
    .filter((item) => item.completed)
    .reduce((sum, item) => sum + item.weight, 0);

  return {
    items,
    totalWeight,
    completedWeight,
    percentage: totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0,
  };
}

export { COMPLETION_ITEMS };