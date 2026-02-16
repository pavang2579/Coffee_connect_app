import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PROFILE: 'sipvibe_profile',
  ORDERS: 'sipvibe_orders',
  MATCHES: 'sipvibe_matches',
  MESSAGES: 'sipvibe_messages',
  AUTH: 'sipvibe_auth',
  AI_CREDITS: 'sipvibe_ai_credits',
  AI_GALLERY: 'sipvibe_ai_gallery',
};

export interface AuthData {
  phoneNumber: string;
  isVerified: boolean;
  verifiedAt: number;
  replitUserId?: string;
  replitUsername?: string;
  replitProfileImage?: string;
}

export interface Profile {
  id: string;
  name: string;
  bio: string;
  favoriteOrder: string;
  avatar: string;
  photoUri?: string;
  interests: string[];
  phoneNumber: string;
  createdAt: number;
  enrichment?: ProfileEnrichment;
}

export interface ProfileEnrichment {
  conversationStarters: string[];
  matchingTags: string[];
  personalitySummary: string;
  coffeeMeetupStyle: string;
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
  shopId?: string;
}

export interface Match {
  id: string;
  orderId: string;
  shopId?: string;
  matchedPerson: {
    name: string;
    bio: string;
    favoriteOrder: string;
    avatar: string;
    interests: string[];
    enrichment?: ProfileEnrichment;
  };
  timestamp: number;
  chatMessages: ChatMessage[];
  commonInterests: string[];
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'me' | 'them';
  timestamp: number;
}

const FAKE_NAMES = [
  'Aarav', 'Priya', 'Rohan', 'Sneha', 'Arjun',
  'Kavya', 'Vikram', 'Ananya', 'Karthik', 'Meera',
  'Rahul', 'Divya', 'Nikhil', 'Riya', 'Siddharth',
];

const FAKE_BIOS = [
  'Software engineer who loves filter coffee and deep conversations.',
  'Startup founder exploring Bengaluru one coffee at a time.',
  'Designer by day, coffee connoisseur by always.',
  'New to Bengaluru, looking for coffee buddies and local tips.',
  'Bookworm who haunts every coffee shop in Koramangala.',
  'Music producer fueled by espresso and good vibes.',
  'Freelance writer always looking for the perfect writing spot.',
  'Dog parent and cold brew addict based in Indiranagar.',
  'Yoga instructor who believes in mindful coffee breaks.',
  'Product manager running on cold brew and deadlines.',
];

const FAKE_ORDERS = [
  'Oat Milk Latte', 'Filter Coffee', 'Cappuccino', 'Cold Brew',
  'Matcha Latte', 'Flat White', 'Cortado', 'Espresso',
];

const ALL_INTERESTS = [
  'tech', 'startups', 'design', 'music', 'reading', 'fitness',
  'travel', 'food', 'art', 'photography', 'movies', 'gaming',
  'yoga', 'pets', 'coding', 'writing', 'finance', 'networking',
  'sustainability', 'cooking',
];

const AVATARS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

const GREETING_MESSAGES = [
  "Hey! Looks like we're both grabbing coffee. What are you having?",
  "Hi there! Great taste in coffee. Been to this place before?",
  "Hello! Perfect timing for a coffee break, right?",
  "Hey! I see we share some interests. Tell me more about yourself!",
  "Hi! Another coffee lover in the queue. What brings you here today?",
];

function pickRandom<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function generateFakePerson(userInterests: string[]) {
  const name = FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)];
  const bio = FAKE_BIOS[Math.floor(Math.random() * FAKE_BIOS.length)];
  const favoriteOrder = FAKE_ORDERS[Math.floor(Math.random() * FAKE_ORDERS.length)];
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];

  const sharedCount = Math.min(2, userInterests.length);
  const sharedInterests = pickRandom(userInterests, sharedCount);
  const otherInterests = pickRandom(
    ALL_INTERESTS.filter(i => !sharedInterests.includes(i)),
    3
  );
  const interests = [...sharedInterests, ...otherInterests];

  return { name, bio, favoriteOrder, avatar, interests };
}

export async function getAuth(): Promise<AuthData | null> {
  const data = await AsyncStorage.getItem(KEYS.AUTH);
  return data ? JSON.parse(data) : null;
}

export async function saveAuth(auth: AuthData): Promise<void> {
  await AsyncStorage.setItem(KEYS.AUTH, JSON.stringify(auth));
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

export async function createMatch(orderId: string, userInterests: string[], shopId?: string): Promise<Match> {
  const matches = await getMatches();
  const person = generateFakePerson(userInterests);
  const greeting = GREETING_MESSAGES[Math.floor(Math.random() * GREETING_MESSAGES.length)];

  const commonInterests = person.interests.filter(i => userInterests.includes(i));

  const match: Match = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    orderId,
    shopId,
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
    commonInterests,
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
  "This place has the best atmosphere, don't you think?",
  "So what do you do when you're not grabbing coffee?",
  "Ha, same! Nothing beats a good cup of coffee.",
  "We should try the other coffee shops around here too!",
  "That's awesome! Bengaluru has such a great coffee scene.",
];

export async function getAutoReply(): Promise<string> {
  return REPLY_MESSAGES[Math.floor(Math.random() * REPLY_MESSAGES.length)];
}

export interface AICreditsData {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  history: CreditTransaction[];
}

export interface CreditTransaction {
  id: string;
  type: 'earned' | 'spent';
  amount: number;
  reason: string;
  timestamp: number;
}

export type AIGenType = 'profile_pic' | 'coffee_art' | 'memory' | 'meetup_highlight' | 'reel';

export interface AIGenItem {
  id: string;
  type: AIGenType;
  prompt: string;
  imageUrl: string;
  createdAt: number;
  creditCost: number;
}

export const AI_GEN_COSTS: Record<AIGenType, number> = {
  profile_pic: 3,
  coffee_art: 2,
  memory: 2,
  meetup_highlight: 5,
  reel: 5,
};

export const AI_GEN_LABELS: Record<AIGenType, string> = {
  profile_pic: 'Profile Picture',
  coffee_art: 'Coffee Art',
  memory: 'Memory',
  meetup_highlight: 'Meetup Highlight',
  reel: 'Reel',
};

export const CREDITS_PER_ORDER = 3;

export async function getAICredits(): Promise<AICreditsData> {
  const data = await AsyncStorage.getItem(KEYS.AI_CREDITS);
  return data ? JSON.parse(data) : { balance: 0, totalEarned: 0, totalSpent: 0, history: [] };
}

export async function earnCredits(amount: number, reason: string): Promise<AICreditsData> {
  const credits = await getAICredits();
  const tx: CreditTransaction = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    type: 'earned',
    amount,
    reason,
    timestamp: Date.now(),
  };
  credits.balance += amount;
  credits.totalEarned += amount;
  credits.history.unshift(tx);
  await AsyncStorage.setItem(KEYS.AI_CREDITS, JSON.stringify(credits));
  return credits;
}

export async function spendCredits(amount: number, reason: string): Promise<AICreditsData> {
  const credits = await getAICredits();
  if (credits.balance < amount) throw new Error('Not enough credits');
  const tx: CreditTransaction = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    type: 'spent',
    amount,
    reason,
    timestamp: Date.now(),
  };
  credits.balance -= amount;
  credits.totalSpent += amount;
  credits.history.unshift(tx);
  await AsyncStorage.setItem(KEYS.AI_CREDITS, JSON.stringify(credits));
  return credits;
}

export async function getAIGallery(): Promise<AIGenItem[]> {
  const data = await AsyncStorage.getItem(KEYS.AI_GALLERY);
  return data ? JSON.parse(data) : [];
}

export async function saveAIGenItem(item: AIGenItem): Promise<void> {
  const gallery = await getAIGallery();
  gallery.unshift(item);
  await AsyncStorage.setItem(KEYS.AI_GALLERY, JSON.stringify(gallery));
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.PROFILE, KEYS.ORDERS, KEYS.MATCHES, KEYS.MESSAGES, KEYS.AUTH, KEYS.AI_CREDITS, KEYS.AI_GALLERY]);
}
