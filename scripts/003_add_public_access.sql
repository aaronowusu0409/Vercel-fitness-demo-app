-- Enable RLS on all tables
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_templates ENABLE ROW LEVEL SECURITY;

-- Create public access policies for workouts (since this is a personal app without auth)
CREATE POLICY "Allow public read access on workouts" ON workouts FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on workouts" ON workouts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on workouts" ON workouts FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on workouts" ON workouts FOR DELETE USING (true);

-- Create public access policies for exercises
CREATE POLICY "Allow public read access on exercises" ON exercises FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on exercises" ON exercises FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on exercises" ON exercises FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on exercises" ON exercises FOR DELETE USING (true);

-- Create public access policies for workout_sessions
CREATE POLICY "Allow public read access on workout_sessions" ON workout_sessions FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on workout_sessions" ON workout_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on workout_sessions" ON workout_sessions FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on workout_sessions" ON workout_sessions FOR DELETE USING (true);

-- Create public access policies for exercise_logs
CREATE POLICY "Allow public read access on exercise_logs" ON exercise_logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on exercise_logs" ON exercise_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on exercise_logs" ON exercise_logs FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on exercise_logs" ON exercise_logs FOR DELETE USING (true);

-- Create public access policies for exercise_templates
CREATE POLICY "Allow public read access on exercise_templates" ON exercise_templates FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on exercise_templates" ON exercise_templates FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on exercise_templates" ON exercise_templates FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access on exercise_templates" ON exercise_templates FOR DELETE USING (true);
