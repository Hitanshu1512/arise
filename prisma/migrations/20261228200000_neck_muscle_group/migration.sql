-- Adds a Neck muscle group for neck exercises. Additive: no existing rows change.
ALTER TYPE "MuscleGroup" ADD VALUE IF NOT EXISTS 'NECK' BEFORE 'FULL_BODY';
