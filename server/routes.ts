import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeAccount } from "./ai-analyzer";
import { z } from "zod";

const ScanRequestSchema = z.object({
  username: z.string().min(1).max(100),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Account scanning endpoint
  app.post("/api/scan", async (req, res) => {
    try {
      const body = ScanRequestSchema.parse(req.body);
      const username = body.username;

      // Analyze the account using Grok AI
      const analysis = await analyzeAccount(username);

      res.json({
        success: true,
        data: {
          username: analysis.username,
          dormancyScore: analysis.dormancyScore,
          activitySpikeScore: analysis.activitySpikeScore,
          isZombie: analysis.isZombie,
          confidence: analysis.confidence,
          reasoning: analysis.reasoning,
          profileIntel: analysis.profileIntel,
          fakeEngagement: analysis.fakeEngagement,
          aiAuthorship: analysis.aiAuthorship,
          accuracyVerification: analysis.accuracyVerification,
        }
      });

    } catch (error) {
      console.error('Scan error:', error);
      
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Invalid request. Username is required.'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to analyze account. Please try again.'
        });
      }
    }
  });

  return httpServer;
}
