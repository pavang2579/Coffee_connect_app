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

export async function generateAIImage(type: string, prompt: string, userName: string): Promise<{ description: string; imagePrompt: string }> {
  try {
    const contextMap: Record<string, string> = {
      profile_pic: `Create a vivid artistic description for a profile avatar image. The user "${userName}" wants: "${prompt}". Describe a stylized, artistic portrait or avatar - NOT a photograph. Think anime, illustration, or digital art style.`,
      coffee_art: `Create a vivid artistic description for coffee latte art or coffee-themed artwork. The user wants: "${prompt}". Describe beautiful coffee art, latte art patterns, or coffee-themed illustrations.`,
      memory: `Create a vivid artistic description for a memory/moment captured at a coffee meetup. The user wants: "${prompt}". Describe a warm, nostalgic scene of people connecting over coffee in Bengaluru.`,
      meetup_highlight: `Create a vivid artistic description for a meetup highlight video thumbnail. The user wants: "${prompt}". Describe an energetic, social scene of people meeting at a trendy Bengaluru coffee shop.`,
      reel: `Create a vivid artistic description for a short social media reel thumbnail. The user wants: "${prompt}". Describe a vibrant, shareable moment from a coffee meetup.`,
    };

    const systemPrompt = contextMap[type] || contextMap['coffee_art'];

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
      contents: `${systemPrompt}\n\nReturn a JSON with:\n1. "description" - a 1-2 sentence description of what the image would look like\n2. "imagePrompt" - a detailed image generation prompt (50-100 words) that could be used with an AI image generator`,
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
    return { description: "A beautiful coffee-themed artwork", imagePrompt: prompt };
  } catch (error) {
    console.error("AI image generation error:", error);
    return { description: "A beautiful coffee-themed artwork", imagePrompt: prompt };
  }
}
