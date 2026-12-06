INSERT INTO muscle_groups (name) VALUES
    ('Chest'), ('Back'), ('Shoulders'), ('Biceps'), ('Triceps'), ('Forearms'),
    ('Core'), ('Quadriceps'), ('Hamstrings'), ('Glutes'), ('Calves'), ('Full Body')
ON CONFLICT (name) DO NOTHING;

INSERT INTO exercises (name, muscle_group_id, description)
SELECT catalog.name, muscle_groups.id, catalog.description
FROM (VALUES
    ('Chest', 'Barbell Bench Press', 'Lower a barbell to the chest and press it upward from a flat bench.'),
    ('Chest', 'Incline Dumbbell Press', 'Press dumbbells upward from an inclined bench.'),
    ('Chest', 'Push-Up', 'Lower the chest between the hands and press back to a straight-arm plank.'),
    ('Chest', 'Cable Fly', 'Bring the cable handles together in front of the chest in a wide arc.'),
    ('Back', 'Pull-Up', 'Pull the chin above an overhead bar using an overhand grip.'),
    ('Back', 'Lat Pulldown', 'Pull the cable bar toward the upper chest from a seated position.'),
    ('Back', 'Bent-Over Barbell Row', 'Hinge forward and row a barbell toward the lower ribs.'),
    ('Back', 'Seated Cable Row', 'Pull a cable handle toward the torso while seated.'),
    ('Shoulders', 'Overhead Press', 'Press a barbell from shoulder height to overhead while standing.'),
    ('Shoulders', 'Dumbbell Lateral Raise', 'Raise dumbbells out to the sides to shoulder height.'),
    ('Shoulders', 'Reverse Dumbbell Fly', 'Hinge forward and lift dumbbells out to the sides with soft elbows.'),
    ('Biceps', 'Dumbbell Curl', 'Curl dumbbells toward the shoulders with the palms facing up.'),
    ('Biceps', 'Hammer Curl', 'Curl dumbbells with the palms facing each other.'),
    ('Biceps', 'Preacher Curl', 'Curl a weight with the upper arms supported on a preacher bench.'),
    ('Triceps', 'Cable Triceps Pushdown', 'Extend the elbows to press a cable handle toward the thighs.'),
    ('Triceps', 'Overhead Triceps Extension', 'Extend the elbows to lift a dumbbell from behind the head.'),
    ('Triceps', 'Parallel Bar Dip', 'Bend and extend the elbows on parallel bars with the torso upright.'),
    ('Forearms', 'Wrist Curl', 'Flex the wrists with the forearms supported and palms facing up.'),
    ('Forearms', 'Reverse Wrist Curl', 'Lift the backs of the hands with the forearms supported.'),
    ('Forearms', 'Farmer''s Carry', 'Walk with a weight in each hand and the torso upright.'),
    ('Core', 'Plank', 'Hold a straight line from shoulders to heels on the forearms and toes.'),
    ('Core', 'Dead Bug', 'Lower the opposite arm and leg while keeping the lower back steady.'),
    ('Core', 'Hanging Knee Raise', 'Draw the knees toward the torso while hanging from a bar.'),
    ('Core', 'Cable Pallof Press', 'Press a cable handle forward while resisting rotation of the torso.'),
    ('Quadriceps', 'Back Squat', 'Lower into a squat with a barbell across the upper back, then stand.'),
    ('Quadriceps', 'Front Squat', 'Squat with the barbell supported at the front of the shoulders.'),
    ('Quadriceps', 'Leg Press', 'Push the sled away with both feet from a seated position.'),
    ('Quadriceps', 'Leg Extension', 'Straighten the knees against a padded lever while seated.'),
    ('Hamstrings', 'Romanian Deadlift', 'Hinge at the hips with soft knees and the bar close to the legs.'),
    ('Hamstrings', 'Seated Leg Curl', 'Bend the knees against resistance while seated.'),
    ('Hamstrings', 'Lying Leg Curl', 'Curl the heel pads toward the hips while lying face down.'),
    ('Glutes', 'Barbell Hip Thrust', 'Extend the hips with the upper back on a bench and the bar across the hips.'),
    ('Glutes', 'Glute Bridge', 'Raise the hips from the floor by driving through both feet.'),
    ('Glutes', 'Cable Glute Kickback', 'Extend one leg behind the body against cable resistance.'),
    ('Calves', 'Standing Calf Raise', 'Lift both heels while standing with the knees nearly straight.'),
    ('Calves', 'Seated Calf Raise', 'Lift both heels while seated with resistance above the knees.'),
    ('Calves', 'Single-Leg Calf Raise', 'Lift the heel of the standing leg through a controlled range.'),
    ('Full Body', 'Deadlift', 'Lift a barbell from the floor by extending the knees and hips.'),
    ('Full Body', 'Kettlebell Swing', 'Drive the hips forward to swing a kettlebell to chest height.'),
    ('Full Body', 'Dumbbell Thruster', 'Rise from a front squat and press the dumbbells overhead.')
) AS catalog(group_name, name, description)
JOIN muscle_groups ON muscle_groups.name = catalog.group_name
ON CONFLICT DO NOTHING;
