# Workout Log & Fitness Tracker

A personal training log: people build a library of exercises, plan routines, log workouts set by set, and review records and progress.

## Library

**Exercise**:
A named movement with one muscle group; either a shared exercise or a personal exercise.
_Avoid_: Movement, lift

**Shared exercise**:
An exercise from the read-only catalog that every user can see.
_Avoid_: System exercise, default exercise

**Personal exercise**:
An exercise a user created; visible only to them.
_Avoid_: Custom exercise, own exercise

**Muscle group**:
The single body area an exercise is filed under (one of a fixed list of twelve).
_Avoid_: Body part, category

**Exercise illustration**:
A licensed line drawing showing how a shared exercise is performed.
_Avoid_: Exercise image, photo

**Muscle figure**:
An anatomical body drawing with an exercise's muscle group highlighted; shown when no exercise illustration exists.
_Avoid_: Body map, muscle diagram

## Planning

**Routine**:
A reusable plan of ordered exercises, each with target sets and a rest duration; never itself a record of training.
_Avoid_: Template, program, plan

**Target**:
The planned weight and reps for one set in a routine.
_Avoid_: Goal, planned set

**Rest duration**:
The seconds to rest after completing a set of a given exercise.
_Avoid_: Rest time, break

## Training

**Workout**:
One training occasion, either in progress or saved; the only word users see for it.
_Avoid_: Session (in the UI), training, log entry

**Session**:
A saved workout, as the code and API name it; never shown to users.
_Avoid_: Using it in UI copy

**Set**:
One round of an exercise in a workout, with an actual weight and reps.
_Avoid_: Round, entry

**Completed set**:
A set the user marked done; only completed sets are saved and counted.
_Avoid_: Logged set, finished set

**Rest timer**:
The countdown that starts when a set is completed and the exercise's rest duration is above zero.
_Avoid_: Rest clock, countdown

## Results

**Volume**:
Weight × reps, summed over sets, exercises, workouts or a period.
_Avoid_: Tonnage, load

**Personal record**:
An all-time best for an exercise: best weight, best reps, or best single-set volume. Shortened to "PB" only on the badge.
_Avoid_: PR, personal best (in running text), record
