-- ============================================================
-- SEED DATA — run AFTER creating a user account in your app
-- Replace 'YOUR_USER_ID' with your actual auth.users UUID
-- ============================================================

-- To find your user ID: SELECT id FROM auth.users;

DO $$
DECLARE
  uid uuid;
BEGIN
  SELECT id INTO uid FROM auth.users LIMIT 1;

  IF uid IS NULL THEN
    RAISE NOTICE 'No users found. Sign up first, then run this seed.';
    RETURN;
  END IF;

  -- Profile
  INSERT INTO public.profiles (id, name, calorie_goal, protein_goal, carbs_goal, fat_goal, water_goal)
  VALUES (uid, 'Toby', 2500, 180, 300, 80, 2500)
  ON CONFLICT (id) DO UPDATE SET name = 'Toby';

  -- Health logs (last 14 days)
  INSERT INTO public.health_logs (user_id, date, weight_kg, water_ml, sleep_bedtime, sleep_waketime, sleep_hours, sleep_quality, whoop_recovery, whoop_hrv, whoop_rhr, whoop_strain, mood, energy)
  VALUES
    (uid, current_date - 13, 83.2, 2250, '22:45', '06:30', 7.8, 7, 74, 62, 52, 12.4, 7, 7),
    (uid, current_date - 12, 83.0, 2500, '23:00', '06:45', 7.8, 8, 81, 71, 50, 14.1, 8, 8),
    (uid, current_date - 11, 82.8, 2000, '22:30', '06:00', 7.5, 6, 65, 55, 54, 11.2, 6, 6),
    (uid, current_date - 10, 82.9, 2750, '23:15', '07:00', 7.8, 7, 78, 67, 51, 13.8, 7, 7),
    (uid, current_date - 9,  82.5, 3000, '22:00', '06:00', 8.0, 9, 88, 79, 48, 10.5, 9, 9),
    (uid, current_date - 8,  82.3, 2500, '23:30', '07:15', 7.8, 7, 72, 60, 53, 15.2, 7, 8),
    (uid, current_date - 7,  82.4, 2250, '22:45', '06:30', 7.8, 8, 76, 65, 51, 13.1, 8, 8),
    (uid, current_date - 6,  82.2, 2500, '22:00', '06:00', 8.0, 9, 85, 74, 49, 12.0, 8, 9),
    (uid, current_date - 5,  82.1, 3000, '21:45', '05:45', 8.0, 8, 82, 70, 50, 11.8, 8, 8),
    (uid, current_date - 4,  81.9, 2750, '23:00', '06:45', 7.8, 7, 77, 66, 52, 14.5, 7, 7),
    (uid, current_date - 3,  81.8, 2500, '22:30', '06:30', 8.0, 8, 80, 69, 51, 13.2, 8, 8),
    (uid, current_date - 2,  81.7, 2250, '23:15', '07:00', 7.8, 7, 75, 63, 53, 12.7, 7, 7),
    (uid, current_date - 1,  81.5, 3000, '22:00', '06:00', 8.0, 9, 87, 77, 49, 10.9, 9, 9),
    (uid, current_date,      81.4, 2000, '22:30', '06:15', 7.8, 8, 79, 68, 51, 0,    8, 8)
  ON CONFLICT (user_id, date) DO NOTHING;

  -- Workouts (last 10 days)
  WITH w1 AS (
    INSERT INTO public.workouts (user_id, date, type, notes)
    VALUES (uid, current_date - 11, 'Push', 'Felt strong on bench today')
    RETURNING id
  )
  INSERT INTO public.exercises (workout_id, user_id, name, sets)
  SELECT w1.id, uid, name, sets::jsonb FROM (
    VALUES
      ('Bench Press', '[{"reps":8,"weight_kg":90},{"reps":8,"weight_kg":92.5},{"reps":6,"weight_kg":95}]'),
      ('Overhead Press', '[{"reps":10,"weight_kg":60},{"reps":8,"weight_kg":62.5},{"reps":8,"weight_kg":62.5}]'),
      ('Tricep Dips', '[{"reps":12,"weight_kg":0},{"reps":12,"weight_kg":0},{"reps":10,"weight_kg":0}]')
  ) AS e(name, sets)
  CROSS JOIN w1;

  WITH w2 AS (
    INSERT INTO public.workouts (user_id, date, type, notes)
    VALUES (uid, current_date - 9, 'Pull', 'New PB on deadlift!')
    RETURNING id
  )
  INSERT INTO public.exercises (workout_id, user_id, name, sets)
  SELECT w2.id, uid, name, sets::jsonb FROM (
    VALUES
      ('Deadlift', '[{"reps":5,"weight_kg":160},{"reps":5,"weight_kg":165},{"reps":3,"weight_kg":170,"is_pb":true}]'),
      ('Pull-ups', '[{"reps":10,"weight_kg":0},{"reps":8,"weight_kg":0},{"reps":7,"weight_kg":0}]'),
      ('Barbell Row', '[{"reps":8,"weight_kg":80},{"reps":8,"weight_kg":82.5},{"reps":8,"weight_kg":82.5}]')
  ) AS e(name, sets)
  CROSS JOIN w2;

  WITH w3 AS (
    INSERT INTO public.workouts (user_id, date, type, notes)
    VALUES (uid, current_date - 7, 'Legs', 'Quad focused')
    RETURNING id
  )
  INSERT INTO public.exercises (workout_id, user_id, name, sets)
  SELECT w3.id, uid, name, sets::jsonb FROM (
    VALUES
      ('Squat', '[{"reps":5,"weight_kg":130},{"reps":5,"weight_kg":135},{"reps":5,"weight_kg":137.5}]'),
      ('Leg Press', '[{"reps":12,"weight_kg":200},{"reps":12,"weight_kg":220},{"reps":10,"weight_kg":240}]'),
      ('Romanian Deadlift', '[{"reps":10,"weight_kg":100},{"reps":10,"weight_kg":100},{"reps":8,"weight_kg":105}]')
  ) AS e(name, sets)
  CROSS JOIN w3;

  WITH w4 AS (
    INSERT INTO public.workouts (user_id, date, type, notes)
    VALUES (uid, current_date - 5, 'Push', 'Volume day')
    RETURNING id
  )
  INSERT INTO public.exercises (workout_id, user_id, name, sets)
  SELECT w4.id, uid, name, sets::jsonb FROM (
    VALUES
      ('Incline Bench', '[{"reps":10,"weight_kg":80},{"reps":10,"weight_kg":80},{"reps":8,"weight_kg":80}]'),
      ('Cable Fly', '[{"reps":15,"weight_kg":20},{"reps":15,"weight_kg":22.5},{"reps":12,"weight_kg":22.5}]'),
      ('Lateral Raises', '[{"reps":15,"weight_kg":12.5},{"reps":15,"weight_kg":12.5},{"reps":12,"weight_kg":15}]')
  ) AS e(name, sets)
  CROSS JOIN w4;

  WITH w5 AS (
    INSERT INTO public.workouts (user_id, date, type, notes)
    VALUES (uid, current_date - 3, 'Pull', 'Back width focus')
    RETURNING id
  )
  INSERT INTO public.exercises (workout_id, user_id, name, sets)
  SELECT w5.id, uid, name, sets::jsonb FROM (
    VALUES
      ('Lat Pulldown', '[{"reps":12,"weight_kg":70},{"reps":10,"weight_kg":75},{"reps":10,"weight_kg":75}]'),
      ('Seated Row', '[{"reps":12,"weight_kg":65},{"reps":10,"weight_kg":70},{"reps":10,"weight_kg":72.5}]'),
      ('Face Pulls', '[{"reps":20,"weight_kg":30},{"reps":20,"weight_kg":30},{"reps":15,"weight_kg":32.5}]')
  ) AS e(name, sets)
  CROSS JOIN w5;

  -- Nutrition logs (last 7 days)
  INSERT INTO public.nutrition_logs (user_id, date, meal_name, calories, protein_g, carbs_g, fat_g)
  VALUES
    (uid, current_date - 6, 'Overnight Oats', 420, 22, 65, 8),
    (uid, current_date - 6, 'Chicken Rice Bowl', 680, 52, 78, 14),
    (uid, current_date - 6, 'Protein Shake', 220, 40, 12, 4),
    (uid, current_date - 6, 'Salmon & Veg', 580, 48, 32, 22),
    (uid, current_date - 5, 'Greek Yogurt & Berries', 310, 25, 42, 5),
    (uid, current_date - 5, 'Turkey Wrap', 520, 38, 58, 16),
    (uid, current_date - 5, 'Protein Shake', 220, 40, 12, 4),
    (uid, current_date - 5, 'Beef Stir Fry', 640, 46, 54, 22),
    (uid, current_date - 4, 'Scrambled Eggs & Toast', 480, 32, 44, 18),
    (uid, current_date - 4, 'Chicken Salad', 390, 40, 22, 12),
    (uid, current_date - 4, 'Cottage Cheese', 180, 25, 8, 4),
    (uid, current_date - 4, 'Pasta Bolognese', 780, 42, 96, 24),
    (uid, current_date - 3, 'Overnight Oats', 420, 22, 65, 8),
    (uid, current_date - 3, 'Tuna Sandwich', 450, 36, 52, 12),
    (uid, current_date - 3, 'Protein Shake', 220, 40, 12, 4),
    (uid, current_date - 3, 'Grilled Chicken & Sweet Potato', 620, 50, 62, 16),
    (uid, current_date - 2, 'Omelette', 380, 30, 8, 24),
    (uid, current_date - 2, 'Chicken & Rice', 680, 52, 78, 14),
    (uid, current_date - 2, 'Protein Bar', 220, 20, 28, 8),
    (uid, current_date - 2, 'Lean Beef & Veg', 560, 48, 28, 22),
    (uid, current_date - 1, 'Greek Yogurt Parfait', 340, 28, 46, 6),
    (uid, current_date - 1, 'Chicken Wrap', 520, 42, 56, 14),
    (uid, current_date - 1, 'Protein Shake', 220, 40, 12, 4),
    (uid, current_date - 1, 'Salmon Bowl', 620, 48, 52, 24),
    (uid, current_date, 'Overnight Oats', 420, 22, 65, 8),
    (uid, current_date, 'Chicken Rice Bowl', 680, 52, 78, 14)
  ON CONFLICT DO NOTHING;

  -- Journal entries (last 7 days)
  INSERT INTO public.journal_entries (user_id, date, grateful, focus, reflection, free_write)
  VALUES
    (uid, current_date - 6,
      'Grateful for a productive morning session and the sunny weather.',
      'Finish the project proposal and get a solid workout in.',
      'Good day overall. Hit all my targets and felt focused throughout. Sleep was a bit off but energy held up.',
      'Been thinking about the direction I want to take things this quarter. Feeling more clarity than I have in a while.'),
    (uid, current_date - 5,
      'Grateful for my health and the ability to train hard.',
      'Deep work block — no meetings, just execution.',
      'Crushed the deep work block. New PB on deadlift which was a great boost. Need to be more consistent with evening wind-down.',
      null),
    (uid, current_date - 4,
      'Grateful for good food and good conversations.',
      'Review Q2 plan and catch up on reading.',
      'Solid day. Nutrition was on point. Felt a bit distracted in the afternoon but recovered well.',
      'Reading Atomic Habits again — the habits stacking concept is clicking more this time around.'),
    (uid, current_date - 3,
      'Grateful for uninterrupted sleep and a clear morning.',
      'Legs day + meal prep for the week.',
      'Fantastic day. Everything felt aligned — energy, focus, and mood all high. Meal prep done, legs destroyed.',
      null),
    (uid, current_date - 2,
      'Grateful for the progress I can see in the mirror.',
      'Wrap up outstanding tasks and plan the week ahead.',
      'Productive but tiring. Wrapped up several loose ends. Looking forward to a rest day tomorrow.',
      'Starting to see real changes in body composition after staying consistent for 6 weeks. Staying the course.'),
    (uid, current_date - 1,
      'Grateful for a rest day and time to recharge.',
      'Rest, recovery, and light reading.',
      'Good recovery day. Body feels refreshed. Sleep quality was excellent. Ready to go again tomorrow.',
      null),
    (uid, current_date,
      'Grateful for another day to improve.',
      'Morning workout + focused work session.',
      null,
      null)
  ON CONFLICT (user_id, date) DO NOTHING;

  RAISE NOTICE 'Seed complete for user %', uid;
END;
$$;
