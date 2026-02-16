import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { enrichProfile, generateAIImageReal, analyzeMemoryImage } from "./gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/auth/me", (req: Request, res: Response) => {
    const userId = req.headers["x-replit-user-id"] as string | undefined;
    const userName = req.headers["x-replit-user-name"] as string | undefined;
    const userProfileImage = req.headers["x-replit-user-profile-image"] as string | undefined;

    if (!userId || !userName) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    return res.json({
      id: userId,
      username: userName,
      profileImage: userProfileImage || null,
    });
  });

  app.post("/api/enrich-profile", async (req: Request, res: Response) => {
    try {
      const { name, bio, interests, favoriteOrder } = req.body;

      if (!name || !bio || !interests) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const enrichment = await enrichProfile({
        name,
        bio,
        interests: interests || [],
        favoriteOrder: favoriteOrder || "Coffee",
      });

      return res.json(enrichment);
    } catch (error) {
      console.error("Profile enrichment error:", error);
      return res.status(500).json({ error: "Failed to enrich profile" });
    }
  });

  app.post("/api/ai-generate", async (req: Request, res: Response) => {
    try {
      const { type, prompt, userName } = req.body;

      if (!type || !prompt) {
        return res.status(400).json({ error: "Missing type or prompt" });
      }

      const result = await generateAIImageReal(type, prompt, userName || "User");

      return res.json(result);
    } catch (error: any) {
      console.error("AI generation error:", error);
      const isQuota = error?.status === 429 || error?.message?.includes("quota");
      const msg = isQuota
        ? "Image generation quota exceeded. Please enable billing on your Google AI Studio account or try again later."
        : "Failed to generate AI content";
      return res.status(isQuota ? 429 : 500).json({ error: msg });
    }
  });

  app.post("/api/memory-agent", async (req: Request, res: Response) => {
    try {
      const { imageBase64, description, userName } = req.body;

      if (!imageBase64 || !description) {
        return res.status(400).json({ error: "Missing image or description" });
      }

      const result = await analyzeMemoryImage(imageBase64, description, userName || "User");

      return res.json(result);
    } catch (error: any) {
      console.error("Memory agent error:", error);
      const isQuota = error?.status === 429 || error?.message?.includes("quota");
      const msg = isQuota
        ? "Image generation quota exceeded. Please enable billing on your Google AI Studio account or try again later."
        : "Failed to process memory";
      return res.status(isQuota ? 429 : 500).json({ error: msg });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
