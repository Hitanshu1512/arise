-- Display/entry unit for weights. Additive: existing users default to kg and
-- stored weights (always kilograms) are not touched.
CREATE TYPE "WeightUnit" AS ENUM ('KG', 'LB');

ALTER TABLE "User" ADD COLUMN "weightUnit" "WeightUnit" NOT NULL DEFAULT 'KG';
