"use client";

import { createContext, useContext } from "react";
import type { WeightUnit } from "@/lib/units";

// The signed-in user's weight unit for client components (the workout
// screen, the workout builder). Server components read it directly.
const WeightUnitContext = createContext<WeightUnit>("KG");

export function WeightUnitProvider({ unit, children }: { unit: WeightUnit; children: React.ReactNode }) {
  return <WeightUnitContext.Provider value={unit}>{children}</WeightUnitContext.Provider>;
}

export function useWeightUnit(): WeightUnit {
  return useContext(WeightUnitContext);
}
