import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
// do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ProfileEnrichment {
  conversationStarters: string[];
  matchingTags: string[];
  personalitySummary: string;
  coffeeMeetupStyle: string;
}

export async function enrichProfile(profile: {
  name: string;
  bio: string;
  interests: string[];
  favoriteOrder: string;
}): Promise<ProfileEnrichment> {
  try {
    const prompt = `You are analyzing a user profile for a coffee meetup social app called BrewMeet. Based on the following profile, extract key details that would help match this person with compatible coffee meetup partners.

Profile:
- Name: ${profile.name}
- Bio: ${profile.bio}
- Interests: ${profile.interests.join(', ')}
- Favorite Coffee Order: ${profile.favoriteOrder}

Return a JSON object with:
1. "conversationStarters" - array of 3 fun conversation starters someone could use when meeting this person
2. "matchingTags" - array of 5-7 personality/interest tags that could be used for matching (e.g. "creative", "tech-savvy", "outdoorsy")
3. "personalitySummary" - a 1-2 sentence warm description of what this person might be like to have coffee with
4. "coffeeMeetupStyle" - a short phrase describing their likely meetup vibe (e.g. "Deep conversations over slow pour-overs" or "Quick energetic chats with espresso shots")`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            conversationStarters: {
              type: "array",
              items: { type: "string" },
            },
            matchingTags: {
              type: "array",
              items: { type: "string" },
            },
            personalitySummary: { type: "string" },
            coffeeMeetupStyle: { type: "string" },
          },
          required: ["conversationStarters", "matchingTags", "personalitySummary", "coffeeMeetupStyle"],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }

    return getDefaultEnrichment();
  } catch (error) {
    console.error("Gemini enrichment error:", error);
    return getDefaultEnrichment();
  }
}

function getDefaultEnrichment(): ProfileEnrichment {
  return {
    conversationStarters: [
      "What brought you to this coffee shop?",
      "Have you tried anything new on the menu lately?",
      "What's keeping you busy these days?",
    ],
    matchingTags: ["coffee-lover", "social", "friendly"],
    personalitySummary: "A friendly person who enjoys connecting over coffee.",
    coffeeMeetupStyle: "Warm, casual conversations over a good cup",
  };
}

export async function generateAIImageReal(type: string, prompt: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  const contextMap: Record<string, string> = {
    profile_pic: `You are creating an AI image prompt for a user avatar. The user "${userName}" wants: "${prompt}". Create a detailed, vivid prompt for generating a stylized digital art portrait/avatar. NOT a photograph. Think anime, illustration, or digital art style. Include art style, colors, mood, and composition.`,
    coffee_art: `You are creating an AI image prompt for coffee-themed artwork. The user wants: "${prompt}". Create a detailed, vivid prompt for generating beautiful coffee art, latte art patterns, or coffee-themed illustrations with warm tones and cozy cafe aesthetic.`,
    memory: `You are creating an AI image prompt for a coffee meetup memory. The user wants: "${prompt}". Create a detailed, vivid prompt for generating a warm, nostalgic scene of people connecting over coffee in a cozy Bengaluru cafe.`,
    meetup_highlight: `You are creating an AI image prompt for a meetup highlight. The user wants: "${prompt}". Create a detailed, vivid prompt for generating an energetic, vibrant scene of people meeting at a trendy Bengaluru coffee shop.`,
    reel: `You are creating an AI image prompt for a social media reel cover. The user wants: "${prompt}". Create a detailed, vivid prompt for generating a vibrant, eye-catching moment from a coffee meetup.`,
  };

  const systemPrompt = contextMap[type] || contextMap['coffee_art'];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            description: { type: "string" },
            imagePrompt: { type: "string" },
          },
          required: ["description", "imagePrompt"],
        },
      },
      contents: `${systemPrompt}\n\nReturn a JSON with:\n1. "description" - a 1-2 sentence description of what the image looks like, written as if describing a finished artwork\n2. "imagePrompt" - a detailed image generation prompt (30-60 words) optimized for AI image generators. Be specific about subject, style, lighting, colors, composition. Do NOT include negative prompts.`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const data = JSON.parse(rawJson);
      const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(data.imagePrompt)}?width=1024&height=1024&nologo=true&seed=${Date.now() % 100000}`;

      console.log(`Generated AI Image URL for ${userName}: ${pollinationsUrl}`);

      return {
        description: data.description,
        imageUrl: pollinationsUrl,
      };
    }

    return getDefaultImageResult(type, prompt);
  } catch (error) {
    console.error("AI image generation error:", error);
    return getDefaultImageResult(type, prompt);
  }
}

function getDefaultImageResult(type: string, prompt: string): { description: string; imageUrl: string } {
  const defaultPrompts: Record<string, string> = {
    profile_pic: `stylized digital art avatar portrait, warm colors, coffee lover aesthetic, cozy lighting, ${prompt}`,
    coffee_art: `beautiful latte art on coffee cup, warm cafe lighting, artistic foam design, ${prompt}`,
    memory: `warm cozy cafe scene, friends sharing coffee, Bengaluru coffee shop, golden hour, ${prompt}`,
    meetup_highlight: `vibrant social meetup at modern coffee shop, energetic atmosphere, ${prompt}`,
    reel: `eye-catching social media moment, coffee meetup, bright colors, dynamic composition, ${prompt}`,
  };

  const imagePrompt = defaultPrompts[type] || defaultPrompts['coffee_art'];
  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=512&height=512&nologo=true&seed=${Date.now() % 100000}`;

  return {
    description: `A beautiful AI-generated ${type.replace('_', ' ')} artwork inspired by: ${prompt}`,
    imageUrl: pollinationsUrl,
  };
}
