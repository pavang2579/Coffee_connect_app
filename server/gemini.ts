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

async function tryGenerateImage(imagePrompt: string, attempt: number = 1): Promise<{ description: string; imageUrl: string } | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: imagePrompt,
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    const candidates = response.candidates;
    if (candidates && candidates[0]?.content?.parts) {
      let description = "";
      let imageUrl = "";

      for (const part of candidates[0].content.parts) {
        if (part.text) {
          description = part.text;
        }
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || "image/png";
          imageUrl = `data:${mimeType};base64,${base64Data}`;
        }
      }

      if (imageUrl) {
        return { description, imageUrl };
      }
    }
    return null;
  } catch (error: unknown) {
    const apiError = error as { status?: number };
    if (apiError.status === 429 && attempt < 3) {
      const delay = attempt * 10000;
      console.log(`Rate limited on image generation, retrying in ${delay / 1000}s (attempt ${attempt}/3)...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return tryGenerateImage(imagePrompt, attempt + 1);
    }
    throw error;
  }
}

export async function generateAIImageReal(type: string, prompt: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  const contextMap: Record<string, string> = {
    profile_pic: `Create a stylized artistic avatar portrait for a coffee app user named "${userName}". Style: warm, inviting digital illustration. Theme: ${prompt}`,
    coffee_art: `Create beautiful coffee latte art or coffee-themed artwork. Style: warm tones, cozy cafe aesthetic. Theme: ${prompt}`,
    memory: `Create a warm, nostalgic illustration of people connecting over coffee at a cozy Bengaluru cafe. Theme: ${prompt}`,
    meetup_highlight: `Create a vibrant, energetic illustration of a social coffee meetup at a trendy Bengaluru cafe. Theme: ${prompt}`,
    reel: `Create a vibrant, eye-catching illustration for a social media moment at a coffee meetup. Theme: ${prompt}`,
  };

  const imagePrompt = contextMap[type] || contextMap['coffee_art'];

  try {
    const result = await tryGenerateImage(imagePrompt);
    if (result) {
      return {
        description: result.description || `AI-generated ${type.replace('_', ' ')} based on: ${prompt}`,
        imageUrl: result.imageUrl,
      };
    }
    console.log("No image in Gemini response, falling back");
    return await generateFallbackWithDescription(type, prompt, userName);
  } catch (error) {
    console.error("Gemini image generation error:", error);
    return await generateFallbackWithDescription(type, prompt, userName);
  }
}

async function generateFallbackWithDescription(type: string, prompt: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            description: { type: "string" },
          },
          required: ["description"],
        },
      },
      contents: `Describe in 2 vivid sentences what a beautiful AI-generated ${type.replace('_', ' ')} image would look like for the theme: "${prompt}". Make it sound artistic and appealing.`,
    });

    const rawJson = response.text;
    const data = rawJson ? JSON.parse(rawJson) : { description: `A beautiful ${type.replace('_', ' ')} artwork` };

    const colors = [
      ['#C45E3A', '#E8845C', '#F5E6D3'],
      ['#3B2F2F', '#8B7260', '#FAF3EC'],
      ['#E6A96F', '#C45E3A', '#FFF8F0'],
    ];
    const c = colors[Math.floor(Math.random() * colors.length)];
    const svgImage = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:${c[0]}"/><stop offset="100%" style="stop-color:${c[1]}"/></linearGradient></defs><rect width="512" height="512" rx="24" fill="url(#bg)"/><circle cx="256" cy="200" r="60" fill="white" fill-opacity="0.2"/><text x="256" y="210" font-family="sans-serif" font-size="40" fill="white" fill-opacity="0.9" text-anchor="middle">AI</text><text x="256" y="340" font-family="sans-serif" font-size="14" fill="white" fill-opacity="0.7" text-anchor="middle">${type.replace('_', ' ').toUpperCase()}</text></svg>`;
    const base64Svg = Buffer.from(svgImage).toString('base64');

    return {
      description: data.description,
      imageUrl: `data:image/svg+xml;base64,${base64Svg}`,
    };
  } catch {
    return {
      description: `A beautiful ${type.replace('_', ' ')} artwork inspired by: ${prompt}`,
      imageUrl: "",
    };
  }
}
