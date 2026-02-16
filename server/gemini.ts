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

interface ArtDirectionResult {
  description: string;
  palette: string[];
  mood: string;
  composition: string;
  elements: string[];
  title: string;
}

async function getAIArtDirection(type: string, prompt: string, userName: string): Promise<ArtDirectionResult> {
  const contextMap: Record<string, string> = {
    profile_pic: `Create art direction for a stylized avatar/portrait for "${userName}". Theme: "${prompt}". Think abstract, artistic, expressive.`,
    coffee_art: `Create art direction for coffee-themed artwork. Theme: "${prompt}". Think warm, cozy, artistic.`,
    memory: `Create art direction for a coffee meetup memory artwork. Theme: "${prompt}". Think warm, nostalgic, social.`,
    meetup_highlight: `Create art direction for a meetup highlight artwork. Theme: "${prompt}". Think vibrant, energetic, social.`,
    reel: `Create art direction for a social media reel cover. Theme: "${prompt}". Think bold, eye-catching, dynamic.`,
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            description: { type: "string" },
            palette: { type: "array", items: { type: "string" } },
            mood: { type: "string" },
            composition: { type: "string" },
            elements: { type: "array", items: { type: "string" } },
            title: { type: "string" },
          },
          required: ["description", "palette", "mood", "composition", "elements", "title"],
        },
      },
      contents: `${contextMap[type] || contextMap['coffee_art']}

Return a JSON with:
1. "description" - a vivid 2-sentence description of the finished artwork
2. "palette" - array of exactly 5 hex color codes that match the mood (e.g. ["#C45E3A", "#E8845C", "#F5E6D3", "#3B2F2F", "#FAF3EC"])
3. "mood" - one word: "warm", "cool", "vibrant", "serene", "bold", "nostalgic", "energetic"
4. "composition" - one of: "radial", "flowing", "geometric", "layered", "scattered", "centered"
5. "elements" - array of 3-5 abstract visual element keywords like "circles", "waves", "dots", "lines", "arcs", "petals", "spirals"
6. "title" - a short 2-4 word artistic title for the piece`,
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
  } catch (error) {
    console.error("AI art direction error:", error);
  }

  return {
    description: `A beautiful ${type.replace('_', ' ')} artwork inspired by: ${prompt}`,
    palette: ['#C45E3A', '#E8845C', '#F5E6D3', '#3B2F2F', '#FAF3EC'],
    mood: 'warm',
    composition: 'radial',
    elements: ['circles', 'waves', 'dots'],
    title: 'Coffee Art',
  };
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateArtSVG(art: ArtDirectionResult, seed: number): string {
  const rng = seededRandom(seed);
  const W = 512;
  const H = 512;
  const [c1, c2, c3, c4, c5] = art.palette;

  let defs = '';
  let shapes = '';

  defs += `<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:${c1}"/>
    <stop offset="50%" style="stop-color:${c2}"/>
    <stop offset="100%" style="stop-color:${c3}"/>
  </linearGradient>`;

  defs += `<radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" style="stop-color:${c4};stop-opacity:0.3"/>
    <stop offset="100%" style="stop-color:${c4};stop-opacity:0"/>
  </radialGradient>`;

  defs += `<filter id="blur"><feGaussianBlur stdDeviation="8"/></filter>`;
  defs += `<filter id="blur2"><feGaussianBlur stdDeviation="20"/></filter>`;

  shapes += `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  shapes += `<rect width="${W}" height="${H}" fill="url(#glow)"/>`;

  for (const element of art.elements) {
    const count = Math.floor(rng() * 8) + 5;
    for (let i = 0; i < count; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const size = rng() * 60 + 20;
      const opacity = rng() * 0.4 + 0.1;
      const color = [c1, c2, c3, c4, c5][Math.floor(rng() * 5)];
      const rotation = rng() * 360;

      switch (element) {
        case 'circles':
          shapes += `<circle cx="${x}" cy="${y}" r="${size}" fill="${color}" fill-opacity="${opacity}"/>`;
          break;
        case 'waves': {
          const amplitude = rng() * 30 + 10;
          const freq = rng() * 0.02 + 0.01;
          let d = `M 0 ${y}`;
          for (let wx = 0; wx <= W; wx += 10) {
            d += ` L ${wx} ${y + Math.sin(wx * freq + i) * amplitude}`;
          }
          shapes += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${rng() * 3 + 1}" stroke-opacity="${opacity}"/>`;
          break;
        }
        case 'dots':
          shapes += `<circle cx="${x}" cy="${y}" r="${rng() * 8 + 2}" fill="${color}" fill-opacity="${opacity + 0.2}"/>`;
          break;
        case 'lines': {
          const x2 = x + (rng() - 0.5) * 200;
          const y2 = y + (rng() - 0.5) * 200;
          shapes += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${rng() * 3 + 0.5}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
          break;
        }
        case 'arcs': {
          const r = rng() * 80 + 30;
          const startAngle = rng() * Math.PI * 2;
          const endAngle = startAngle + rng() * Math.PI + 0.5;
          const sx = x + r * Math.cos(startAngle);
          const sy = y + r * Math.sin(startAngle);
          const ex = x + r * Math.cos(endAngle);
          const ey = y + r * Math.sin(endAngle);
          shapes += `<path d="M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}" fill="none" stroke="${color}" stroke-width="${rng() * 4 + 1}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
          break;
        }
        case 'petals': {
          const petalR = size * 0.6;
          shapes += `<ellipse cx="${x}" cy="${y}" rx="${petalR}" ry="${petalR * 2.5}" fill="${color}" fill-opacity="${opacity}" transform="rotate(${rotation} ${x} ${y})"/>`;
          break;
        }
        case 'spirals': {
          let d = `M ${x} ${y}`;
          for (let t = 0; t < 6; t += 0.15) {
            const sr = t * 8;
            const sx = x + sr * Math.cos(t + i);
            const sy = y + sr * Math.sin(t + i);
            d += ` L ${sx} ${sy}`;
          }
          shapes += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${rng() * 2 + 0.5}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
          break;
        }
        default: {
          const points = [];
          const sides = Math.floor(rng() * 4) + 3;
          for (let s = 0; s < sides; s++) {
            const angle = (s / sides) * Math.PI * 2 + rotation * Math.PI / 180;
            points.push(`${x + size * Math.cos(angle)},${y + size * Math.sin(angle)}`);
          }
          shapes += `<polygon points="${points.join(' ')}" fill="${color}" fill-opacity="${opacity}"/>`;
        }
      }
    }
  }

  const glowCount = Math.floor(rng() * 3) + 2;
  for (let i = 0; i < glowCount; i++) {
    const gx = rng() * W;
    const gy = rng() * H;
    const gr = rng() * 100 + 50;
    shapes += `<circle cx="${gx}" cy="${gy}" r="${gr}" fill="${[c1, c2, c3][Math.floor(rng() * 3)]}" fill-opacity="0.15" filter="url(#blur2)"/>`;
  }

  shapes += `<rect x="16" y="${H - 52}" width="${W - 32}" height="40" rx="12" fill="${c4}" fill-opacity="0.7"/>`;
  shapes += `<text x="${W / 2}" y="${H - 28}" font-family="sans-serif" font-size="14" fill="${c5}" fill-opacity="0.95" text-anchor="middle" font-weight="bold">${escapeXml(art.title)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>${defs}</defs>
    ${shapes}
  </svg>`;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export async function generateAIImageReal(type: string, prompt: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  const art = await getAIArtDirection(type, prompt, userName);
  const seed = Date.now();
  const svg = generateArtSVG(art, seed);
  const base64Svg = Buffer.from(svg).toString('base64');

  return {
    description: art.description,
    imageUrl: `data:image/svg+xml;base64,${base64Svg}`,
  };
}

export async function analyzeMemoryImage(imageBase64: string, userDescription: string, userName: string): Promise<{ description: string; imageUrl: string }> {
  try {
    const visionPrompt = "You are a Memory Agent for a coffee meetup app called BrewMeet. A user named " + JSON.stringify(userName) + " uploaded a photo and described: " + JSON.stringify(userDescription) + ". Analyze the image to understand the vibe, people, and mood. Create art direction for a unique stylized artwork. Return JSON with: description (2-3 sentences), vibeAnalysis (1 sentence), palette (5 hex colors from photo), mood (warm/cool/vibrant/serene/bold/nostalgic/energetic/intimate), composition (radial/flowing/geometric/layered/scattered/centered), elements (3-5 from: circles/waves/dots/lines/arcs/petals/spirals), title (2-4 words), personDescription (brief artistic), placeDescription (brief artistic).";
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            description: { type: "string" },
            vibeAnalysis: { type: "string" },
            palette: { type: "array", items: { type: "string" } },
            mood: { type: "string" },
            composition: { type: "string" },
            elements: { type: "array", items: { type: "string" } },
            title: { type: "string" },
            personDescription: { type: "string" },
            placeDescription: { type: "string" },
          },
          required: ["description", "vibeAnalysis", "palette", "mood", "composition", "elements", "title", "personDescription", "placeDescription"],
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
      const artDirection: ArtDirectionResult = {
        description: memoryData.description,
        palette: memoryData.palette,
        mood: memoryData.mood,
        composition: memoryData.composition,
        elements: memoryData.elements,
        title: memoryData.title,
      };

      const svg = generateArtSVG(artDirection, Date.now());
      const base64Svg = Buffer.from(svg).toString('base64');

      return {
        description: `${memoryData.vibeAnalysis} ${memoryData.description}`,
        imageUrl: `data:image/svg+xml;base64,${base64Svg}`,
      };
    }

    throw new Error("No response from vision model");
  } catch (error) {
    console.error("Memory agent vision error:", error);
    const fallbackArt: ArtDirectionResult = {
      description: `A warm memory artwork inspired by ${userName}'s coffee meetup: "${userDescription}"`,
      palette: ['#C45E3A', '#E8845C', '#F5E6D3', '#3B2F2F', '#FAF3EC'],
      mood: 'nostalgic',
      composition: 'layered',
      elements: ['circles', 'waves', 'petals'],
      title: 'Coffee Memory',
    };
    const svg = generateArtSVG(fallbackArt, Date.now());
    const base64Svg = Buffer.from(svg).toString('base64');
    return {
      description: fallbackArt.description,
      imageUrl: `data:image/svg+xml;base64,${base64Svg}`,
    };
  }
}
