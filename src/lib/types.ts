export const CATEGORIES = {
  PRODUCE: { name: 'Produce', icon: 'Carrot' },
  DAIRY: { name: 'Dairy', icon: 'Milk' },
  MEAT: { name: 'Meat', icon: 'Beef' },
  BAKERY: { name: 'Bakery', icon: 'Sandwich' },
  PANTRY: { name: 'Pantry', icon: 'Package' },
  FROZEN: { name: 'Frozen', icon: 'Snowflake' },
  OTHER: { name: 'Other', icon: 'Sparkles' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;

export type Item = {
  id: string;
  name: string;
  expiryDate: Date;
  category: CategoryKey;
  consumptionTime: number; // in days
};
