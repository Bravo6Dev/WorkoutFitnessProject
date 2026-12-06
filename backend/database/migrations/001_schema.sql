CREATE TABLE users (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL CHECK (char_length(name) >= 2),
    phone varchar(10) NOT NULL UNIQUE CHECK (phone ~ '^09[0-9]{8}$'),
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE auth_tokens (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash char(64) NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_used_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_tokens_user_idx ON auth_tokens (user_id);

CREATE TABLE muscle_groups (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL UNIQUE
);

CREATE TABLE exercises (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id integer REFERENCES users(id),
    name varchar(100) NOT NULL CHECK (char_length(name) >= 2),
    muscle_group_id integer NOT NULL REFERENCES muscle_groups(id),
    description varchar(500),
    deleted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX exercises_active_name_idx ON exercises (COALESCE(owner_id, 0), lower(name))
    WHERE deleted_at IS NULL;
CREATE INDEX exercises_owner_idx ON exercises (owner_id);
CREATE INDEX exercises_muscle_group_idx ON exercises (muscle_group_id);

CREATE TABLE routines (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id integer NOT NULL REFERENCES users(id),
    name text NOT NULL,
    description text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX routines_owner_idx ON routines (owner_id);

CREATE TABLE routine_exercises (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    routine_id integer NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
    exercise_id integer NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    position integer NOT NULL CHECK (position > 0),
    rest_seconds integer NOT NULL DEFAULT 120 CHECK (rest_seconds BETWEEN 0 AND 600),
    UNIQUE (routine_id, exercise_id),
    UNIQUE (routine_id, position) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX routine_exercises_exercise_idx ON routine_exercises (exercise_id);

CREATE TABLE routine_sets (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    routine_exercise_id integer NOT NULL REFERENCES routine_exercises(id) ON DELETE CASCADE,
    position integer NOT NULL CHECK (position > 0),
    target_weight numeric(7,2) NOT NULL CHECK (target_weight BETWEEN 0 AND 1000),
    target_reps integer NOT NULL CHECK (target_reps BETWEEN 1 AND 100),
    UNIQUE (routine_exercise_id, position) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE workout_sessions (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id integer NOT NULL REFERENCES users(id),
    name varchar(100) NOT NULL CHECK (char_length(name) >= 2),
    session_date date NOT NULL,
    notes varchar(1000),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workout_sessions_owner_date_idx ON workout_sessions (owner_id, session_date DESC);

CREATE TABLE session_exercises (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_id integer NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
    exercise_id integer NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    position integer NOT NULL CHECK (position > 0),
    UNIQUE (session_id, exercise_id),
    UNIQUE (session_id, position) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX session_exercises_exercise_idx ON session_exercises (exercise_id);

CREATE TABLE workout_sets (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_exercise_id integer NOT NULL REFERENCES session_exercises(id) ON DELETE CASCADE,
    position integer NOT NULL CHECK (position > 0),
    weight numeric(7,2) NOT NULL CHECK (weight BETWEEN 0 AND 1000),
    reps integer NOT NULL CHECK (reps BETWEEN 1 AND 100),
    UNIQUE (session_exercise_id, position) DEFERRABLE INITIALLY DEFERRED
);
