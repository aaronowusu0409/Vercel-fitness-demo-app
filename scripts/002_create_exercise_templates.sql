-- Create exercise_templates table (standalone exercises that can be added to workouts)
CREATE TABLE IF NOT EXISTS exercise_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'dumbbell',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_exercise_templates_name ON exercise_templates(name);

-- Insert 12 popular muscle-building exercises
INSERT INTO exercise_templates (name, description, icon) VALUES
  ('Bench Press', 'Chest press lying on a flat bench with barbell or dumbbells', 'dumbbell'),
  ('Squat', 'Lower body compound exercise targeting quads, glutes, and hamstrings', 'dumbbell'),
  ('Deadlift', 'Full body compound lift focusing on posterior chain', 'dumbbell'),
  ('Overhead Press', 'Shoulder press pushing weight directly overhead', 'dumbbell'),
  ('Barbell Row', 'Upper back pulling exercise with barbell', 'dumbbell'),
  ('Pull-ups', 'Upper body pulling exercise using bodyweight', 'dumbbell'),
  ('Lat Pulldown', 'Cable machine exercise targeting lats and upper back', 'dumbbell'),
  ('Bicep Curl', 'Isolation exercise for bicep muscles', 'dumbbell'),
  ('Tricep Dip', 'Compound pushing exercise for triceps and chest', 'dumbbell'),
  ('Leg Press', 'Machine-based lower body compound exercise', 'dumbbell'),
  ('Lunges', 'Single-leg lower body exercise for balance and strength', 'dumbbell'),
  ('Shoulder Lateral Raise', 'Isolation exercise for lateral deltoids', 'dumbbell')
ON CONFLICT DO NOTHING;
