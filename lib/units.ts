// Weights are always stored in kilograms. These helpers only change what is
// shown and how typed numbers are read, so switching units never alters data.
export type WeightUnit = "KG" | "LB";

export const KG_PER_LB = 0.45359237;

export function unitLabel(unit: WeightUnit): string {
  return unit === "LB" ? "lb" : "kg";
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/** A stored kilogram value in the chosen unit, rounded to 0.1. */
export function kgToDisplay(kg: number, unit: WeightUnit): number {
  return round1(unit === "LB" ? kg / KG_PER_LB : kg);
}

/** A number typed in the chosen unit, as kilograms to store. Pounds keep
 * extra precision so the same number shows again when read back. */
export function displayToKg(value: number, unit: WeightUnit): number {
  return unit === "LB" ? Math.round((value * KG_PER_LB) * 10000) / 10000 : value;
}

export function formatWeight(kg: number, unit: WeightUnit): string {
  return `${kgToDisplay(kg, unit)} ${unitLabel(unit)}`;
}
