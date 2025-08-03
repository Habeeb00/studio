import type { Item } from '@/lib/types';

export const mockItems: Item[] = [
  {
    id: '1',
    name: 'Organic Milk',
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 5)),
    category: 'DAIRY',
    consumptionTime: 7,
  },
  {
    id: '2',
    name: 'Sourdough Bread',
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 2)),
    category: 'BAKERY',
    consumptionTime: 3,
  },
  {
    id: '3',
    name: 'Chicken Thighs',
    expiryDate: new Date(new Date().setDate(new Date().getDate() - 1)),
    category: 'MEAT',
    consumptionTime: 2,
  },
  {
    id: '4',
    name: 'Granny Smith Apples',
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 10)),
    category: 'PRODUCE',
    consumptionTime: 14,
  },
  {
    id: '5',
    name: 'Canned Chickpeas',
    expiryDate: new Date(new Date().getFullYear() + 1, new Date().getMonth(), new Date().getDate()),
    category: 'PANTRY',
    consumptionTime: 365,
  },
  {
    id: '6',
    name: 'Frozen Margherita Pizza',
    expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 6)),
    category: 'FROZEN',
    consumptionTime: 180,
  },
    {
    id: '7',
    name: 'Avocado',
    expiryDate: new Date(new Date().setDate(new Date().getDate())),
    category: 'PRODUCE',
    consumptionTime: 3,
  },
  {
    id: '8',
    name: 'Greek Yogurt',
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 14)),
    category: 'DAIRY',
    consumptionTime: 10,
  }
];
