import { GoogleGenAI } from "@google/genai";
import { fal } from "@fal-ai/client";

// DON'T DELETE THIS COMMENT
// the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
// do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

fal.config({
  credentials: process.env.FAL_KEY || "",
});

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

async function generateImagePrompt(type: string, prompt: string, userName: string): Promise<string> {
  const contextMap: Record<string, string> = {
    profile_pic: `Create a detailed image generation prompt for a stylized artistic portrait/avatar for a person named "${userName}". User's idea: "${prompt}". Make it a beautiful, warm, artistic portrait suitable for a coffee social app. Do NOT include any text or watermarks in the image.`,
    coffee_art: `Create a detailed image generation prompt for coffee-themed artwork. User's idea: "${prompt}". Make it a beautiful, warm, cozy coffee scene. Do NOT include any text or watermarks in the image.`,
    memory: `Create a detailed image generation prompt for a coffee meetup memory illustration. User's idea: "${prompt}". Make it warm, nostalgic, capturing a beautiful social moment at a cafe. Do NOT include any text or watermarks in the image.`,
    meetup_highlight: `Create a detailed image generation prompt for a meetup highlight scene. User's idea: "${prompt}". Make it vibrant, energetic, capturing a social coffee gathering. Do NOT include any text or watermarks in the image.`,
    reel: `Create a detailed image generation prompt for a social media reel cover image. User's idea: "${prompt}". Make it bold, eye-catching, dynamic. Do NOT include any text or watermarks in the image.`,
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            imagePrompt: { type: "string" },
            description: { type: "string" },
          },
          required: ["imagePrompt", "description"],
        },
      },
      contents: `${contextMap[type] || contextMap['coffee_art']}

Return a JSON with:
1. "imagePrompt" - a detailed, vivid image generation prompt (50-100 words) that would produce a stunning, photorealistic or beautifully illustrated image. Include details about lighting, colors, composition, style. Do not mention text, watermarks, or logos.
2. "description" - a 1-2 sentence description of the resulting artwork for the user`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return JSON.stringify(result);
    }
  } catch (error) {
    console.error("Prompt generation error:", error);
  }

  return JSON.stringify({
    imagePrompt: `A beautiful ${type.replace('_', ' ')} scene, warm golden lighting, artistic style, coffee shop atmosphere, ${prompt}`,
    description: `A beautiful ${type.replace('_', ' ')} artwork inspired by: ${prompt}`,
  });
}

async function generateHunyuanImage(imagePrompt: string): Promise<string> {
  try {
    const result = await fal.subscribe("fal-ai/hunyuan-image/v3/text-to-image", {
      input: {
        prompt: imagePrompt,
        image_size: "square_hd" as any,
        num_inference_steps: 28,
        guidance_scale: 7.5,
        num_images: 1,
        enable_safety_checker: true,
        output_format: "jpeg" as any,
      },
      logs: false,
    });

    const data = result.data as any;
    if (data?.images && data.images.length > 0 && data.images[0].url) {
      return data.images[0].url;
    }

    throw new Error("No image returned from Hunyuan");
  } catch (error) {
    console.error("Hunyuan image generation error:", error);
    throw error;
  }
}

export async function generateAIImageReal(type: string, prompt: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  const promptResultStr = await generateImagePrompt(type, prompt, userName);
  const promptResult = JSON.parse(promptResultStr);

  const imageUrl = await generateHunyuanImage(promptResult.imagePrompt);

  return {
    description: promptResult.description,
    imageUrl: imageUrl,
  };
}

export async function analyzeMemoryImage(imageBase64: string, userDescription: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  try {
    const visionPrompt = `You are a Memory Agent for a coffee meetup app called BrewMeet. A user named ${JSON.stringify(userName)} uploaded a photo from a meetup and described it as: ${JSON.stringify(userDescription)}.

Analyze the uploaded image to understand the scene, people, setting, and mood. Then create a detailed image generation prompt that would produce a beautiful, stylized artistic illustration capturing the essence of this memory.

Return JSON with:
1. "vibeAnalysis" - 1 sentence about the vibe you detect
2. "description" - 2-3 sentences describing the artwork that will be created
3. "imagePrompt" - a detailed 50-100 word image generation prompt for creating a beautiful artistic illustration that captures this memory's essence. Include style, lighting, colors, composition details. Focus on the warmth and connection. Do NOT include any text, watermarks, or logos in the prompt.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            vibeAnalysis: { type: "string" },
            description: { type: "string" },
            imagePrompt: { type: "string" },
          },
          required: ["vibeAnalysis", "description", "imagePrompt"],
        },
      },
      contents: [
        {
          role: "user" as const,
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
            { text: visionPrompt },
          ],
        },
      ],
    });

    const rawJson = response.text;
    if (rawJson) {
      const memoryData = JSON.parse(rawJson);
      const imageUrl = await generateHunyuanImage(memoryData.imagePrompt);

      return {
        description: `${memoryData.vibeAnalysis} ${memoryData.description}`,
        imageUrl: imageUrl,
      };
    }

    throw new Error("No response from vision model");
  } catch (error) {
    console.error("Memory agent error:", error);
    throw error;
  }
}
