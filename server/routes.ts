import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { enrichProfile } from "./gemini";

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

  const httpServer = createServer(app);
  return httpServer;
}
