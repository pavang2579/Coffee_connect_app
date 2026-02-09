import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PROFILE: 'brewmeet_profile',
  ORDERS: 'brewmeet_orders',
  MATCHES: 'brewmeet_matches',
  MESSAGES: 'brewmeet_messages',
};

export interface Profile {
  id: string;
  name: string;
  bio: string;
  favoriteOrder: string;
  avatar: string;
  createdAt: number;
}

export interface CoffeeOrder {
  id: string;
  drinkName: string;
  drinkIcon: string;
  size: 'small' | 'medium' | 'large';
  extras: string[];
  status: 'pending' | 'matched' | 'ready';
  createdAt: number;
  matchId?: string;
}

export interface Match {
  id: string;
  orderId: string;
  matchedPerson: {
    name: string;
    bio: string;
    favoriteOrder: string;
    avatar: string;
  };
  timestamp: number;
  chatMessages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'me' | 'them';
  timestamp: number;
}

const FAKE_NAMES = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey',
  'Riley', 'Quinn', 'Avery', 'Cameron', 'Dakota',
  'Sage', 'Rowan', 'Blair', 'Reese', 'Finley',
];

const FAKE_BIOS = [
  'Morning coffee enthusiast. Always up for a chat!',
  'Developer by day, barista by heart.',
  'New in town, looking for coffee buddies.',
  'Believes life is too short for bad coffee.',
  'Bookworm who reads at coffee shops.',
  'Music lover who needs caffeine to function.',
  'Freelance designer with a latte addiction.',
  'Dog parent & espresso aficionado.',
  'Yoga instructor fueled by matcha.',
  'Startup founder running on cold brew.',
];

const FAKE_ORDERS = [
  'Oat Milk Latte', 'Americano', 'Cappuccino', 'Cold Brew',
  'Matcha Latte', 'Flat White', 'Cortado', 'Mocha',
];

const AVATARS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

const GREETING_MESSAGES = [
  "Hey! Looks like we're both grabbing coffee. What are you having?",
  "Hi there! Great taste in coffee. Been to this place before?",
  "Hello! Perfect timing for a coffee break, right?",
  "Hey! I'm waiting for my order too. What brings you here today?",
  "Hi! Another coffee lover, I see. What's your go-to order?",
];

function generateFakePerson() {
  const name = FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)];
  const bio = FAKE_BIOS[Math.floor(Math.random() * FAKE_BIOS.length)];
  const favoriteOrder = FAKE_ORDERS[Math.floor(Math.random() * FAKE_ORDERS.length)];
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  return { name, bio, favoriteOrder, avatar };
}

export async function getProfile(): Promise<Profile | null> {
  const data = await AsyncStorage.getItem(KEYS.PROFILE);
  return data ? JSON.parse(data) : null;
}

export async function saveProfile(profile: Profile): Promise<void> {
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export async function getOrders(): Promise<CoffeeOrder[]> {
  const data = await AsyncStorage.getItem(KEYS.ORDERS);
  return data ? JSON.parse(data) : [];
}

export async function saveOrder(order: CoffeeOrder): Promise<void> {
  const orders = await getOrders();
  orders.unshift(order);
  await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

export async function updateOrder(orderId: string, updates: Partial<CoffeeOrder>): Promise<void> {
  const orders = await getOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx >= 0) {
    orders[idx] = { ...orders[idx], ...updates };
    await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  }
}

export async function getMatches(): Promise<Match[]> {
  const data = await AsyncStorage.getItem(KEYS.MATCHES);
  return data ? JSON.parse(data) : [];
}

export async function createMatch(orderId: string): Promise<Match> {
  const matches = await getMatches();
  const person = generateFakePerson();
  const greeting = GREETING_MESSAGES[Math.floor(Math.random() * GREETING_MESSAGES.length)];

  const match: Match = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    orderId,
    matchedPerson: person,
    timestamp: Date.now(),
    chatMessages: [
      {
        id: Date.now().toString() + '_greeting',
        text: greeting,
        sender: 'them',
        timestamp: Date.now(),
      },
    ],
  };

  matches.unshift(match);
  await AsyncStorage.setItem(KEYS.MATCHES, JSON.stringify(matches));
  await updateOrder(orderId, { status: 'matched', matchId: match.id });

  return match;
}

export async function addMessage(matchId: string, text: string, sender: 'me' | 'them'): Promise<ChatMessage> {
  const matches = await getMatches();
  const idx = matches.findIndex(m => m.id === matchId);
  const msg: ChatMessage = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    text,
    sender,
    timestamp: Date.now(),
  };

  if (idx >= 0) {
    matches[idx].chatMessages.push(msg);
    await AsyncStorage.setItem(KEYS.MATCHES, JSON.stringify(matches));
  }

  return msg;
}

const REPLY_MESSAGES = [
  "That sounds great! I've been wanting to try that.",
  "Nice choice! I usually go for something similar.",
  "Oh cool! Have you tried the seasonal menu here?",
  "I love that! Do you come here often?",
  "Good taste! What else do you like to drink?",
  "Interesting! I'm more of a tea person actually, but today I'm in the mood for coffee.",
  "That's awesome! This place has the best atmosphere, don't you think?",
  "Love it here! The baristas really know what they're doing.",
  "So what do you do when you're not grabbing coffee?",
  "Ha, same! Nothing beats a good cup of coffee to start the day.",
];

export async function getAutoReply(): Promise<string> {
  return REPLY_MESSAGES[Math.floor(Math.random() * REPLY_MESSAGES.length)];
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.PROFILE, KEYS.ORDERS, KEYS.MATCHES, KEYS.MESSAGES]);
}
