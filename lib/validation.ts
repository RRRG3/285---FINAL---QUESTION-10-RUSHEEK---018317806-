import { z } from "zod";

export const authSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(4).max(120),
  name: z.string().min(2).max(80).optional()
});

export const voteSchema = z.object({
  playerId: z.string().min(3),
  decision: z.enum(["BID", "PASS", "SKIP"])
});

export const playerFilterSchema = z.object({
  role: z.string().optional(),
  nationality: z.string().optional(),
  priceBand: z.string().optional(),
  risk: z.string().optional(),
  q: z.string().optional(),
  sort: z.string().optional()
});
