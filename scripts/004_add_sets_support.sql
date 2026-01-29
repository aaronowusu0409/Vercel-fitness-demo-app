-- Add target_sets column to exercises table
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS target_sets INTEGER DEFAULT 3;

-- Add set_number column to exercise_logs table
ALTER TABLE exercise_logs ADD COLUMN IF NOT EXISTS set_number INTEGER DEFAULT 1;

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_exercise_logs_set_number ON exercise_logs(workout_session_id, exercise_id, set_number);

-- Update the unique constraint to include set_number (drop if exists first)
-- This ensures we can have multiple logs per exercise (one per set)
DROP INDEX IF EXISTS idx_exercise_logs_unique;
CREATE UNIQUE INDEX idx_exercise_logs_unique ON exercise_logs(workout_session_id, exercise_id, set_number);
