import { z } from "zod";

export const unlockSkillSchema = z.object({
  nodeKey: z.string().trim().min(1).max(100),
});

export const equipTitleSchema = z.object({
  title: z.string().trim().min(1).max(60),
});
