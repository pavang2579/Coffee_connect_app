export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'hot' | 'cold' | 'specialty';
  iconName: string;
}

export const MENU: MenuItem[] = [
  {
    id: 'espresso',
    name: 'Espresso',
    description: 'Bold, concentrated shot of coffee',
    price: 3.50,
    category: 'hot',
    iconName: 'cafe',
  },
  {
    id: 'americano',
    name: 'Americano',
    description: 'Espresso with hot water',
    price: 4.00,
    category: 'hot',
    iconName: 'cafe',
  },
  {
    id: 'latte',
    name: 'Latte',
    description: 'Espresso with steamed milk',
    price: 5.00,
    category: 'hot',
    iconName: 'cafe',
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    description: 'Espresso, steamed milk & foam',
    price: 5.00,
    category: 'hot',
    iconName: 'cafe',
  },
  {
    id: 'flat-white',
    name: 'Flat White',
    description: 'Velvety smooth micro-foam latte',
    price: 5.50,
    category: 'hot',
    iconName: 'cafe',
  },
  {
    id: 'mocha',
    name: 'Mocha',
    description: 'Espresso, chocolate & steamed milk',
    price: 5.50,
    category: 'hot',
    iconName: 'cafe',
  },
  {
    id: 'cold-brew',
    name: 'Cold Brew',
    description: 'Slow-steeped, smooth & refreshing',
    price: 5.00,
    category: 'cold',
    iconName: 'snow',
  },
  {
    id: 'iced-latte',
    name: 'Iced Latte',
    description: 'Espresso over ice with cold milk',
    price: 5.50,
    category: 'cold',
    iconName: 'snow',
  },
  {
    id: 'iced-americano',
    name: 'Iced Americano',
    description: 'Espresso shots over ice & water',
    price: 4.50,
    category: 'cold',
    iconName: 'snow',
  },
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    description: 'Premium matcha with oat milk',
    price: 6.00,
    category: 'specialty',
    iconName: 'leaf',
  },
  {
    id: 'chai-latte',
    name: 'Chai Latte',
    description: 'Spiced tea with steamed milk',
    price: 5.50,
    category: 'specialty',
    iconName: 'leaf',
  },
  {
    id: 'cortado',
    name: 'Cortado',
    description: 'Equal parts espresso & warm milk',
    price: 4.50,
    category: 'specialty',
    iconName: 'cafe',
  },
];

export const EXTRAS = [
  { id: 'oat-milk', name: 'Oat Milk', price: 0.70 },
  { id: 'almond-milk', name: 'Almond Milk', price: 0.70 },
  { id: 'extra-shot', name: 'Extra Shot', price: 0.80 },
  { id: 'vanilla', name: 'Vanilla Syrup', price: 0.50 },
  { id: 'caramel', name: 'Caramel Syrup', price: 0.50 },
  { id: 'whip', name: 'Whipped Cream', price: 0.50 },
];

export const SIZES: { id: string; label: string; multiplier: number }[] = [
  { id: 'small', label: 'S', multiplier: 0.85 },
  { id: 'medium', label: 'M', multiplier: 1 },
  { id: 'large', label: 'L', multiplier: 1.25 },
];
