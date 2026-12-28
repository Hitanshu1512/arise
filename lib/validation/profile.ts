import { z } from "zod";
import { isValidTimeZone } from "@/lib/datetime";

export const updateTimezoneSchema = z.object({
  timezone: z.string().refine(isValidTimeZone, "Unknown timezone"),
});

export const updateWeightUnitSchema = z.object({
  weightUnit: z.enum(["KG", "LB"]),
});
