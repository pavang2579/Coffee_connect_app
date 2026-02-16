import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { enrichProfile, generateAIImageReal, analyzeMemoryImage } from "./gemini";

export async function registerRoutes(app: Express): Promise<Server> {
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
    } catch (error) {
      console.error("AI generation error:", error);
      return res.status(500).json({ error: "Failed to generate AI content" });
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
    } catch (error) {
      console.error("Memory agent error:", error);
      return res.status(500).json({ error: "Failed to process memory" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
