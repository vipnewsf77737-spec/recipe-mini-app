export type Recipe = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  tags: string[];
  cookingTimeMinutes: number;
  servings?: number;
  ingredients: string[];
  steps: string[];
  sourceTelegramUrl?: string;
};