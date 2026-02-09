export interface Interest {
  id: string;
  label: string;
  icon: string;
}

export const INTERESTS: Interest[] = [
  { id: 'tech', label: 'Technology', icon: 'laptop' },
  { id: 'startups', label: 'Startups', icon: 'rocket' },
  { id: 'design', label: 'Design', icon: 'color-palette' },
  { id: 'music', label: 'Music', icon: 'musical-notes' },
  { id: 'reading', label: 'Reading', icon: 'book' },
  { id: 'fitness', label: 'Fitness', icon: 'barbell' },
  { id: 'travel', label: 'Travel', icon: 'airplane' },
  { id: 'food', label: 'Foodie', icon: 'restaurant' },
  { id: 'art', label: 'Art', icon: 'brush' },
  { id: 'photography', label: 'Photography', icon: 'camera' },
  { id: 'movies', label: 'Movies', icon: 'film' },
  { id: 'gaming', label: 'Gaming', icon: 'game-controller' },
  { id: 'yoga', label: 'Yoga', icon: 'leaf' },
  { id: 'pets', label: 'Pet Lover', icon: 'paw' },
  { id: 'coding', label: 'Coding', icon: 'code-slash' },
  { id: 'writing', label: 'Writing', icon: 'pencil' },
  { id: 'finance', label: 'Finance', icon: 'trending-up' },
  { id: 'networking', label: 'Networking', icon: 'people' },
  { id: 'sustainability', label: 'Sustainability', icon: 'earth' },
  { id: 'cooking', label: 'Cooking', icon: 'flame' },
];
