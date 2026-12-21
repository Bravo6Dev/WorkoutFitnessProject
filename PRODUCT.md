# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Fixed by the SRS (§3.5): React + TypeScript + MUI frontend, native PHP backend (no application framework; PDO), PostgreSQL, REST API, Docker Compose, API documented for Apidog.

## Users

People who exercise, with basic technical skill. Primary scene: on a phone at the gym, mid-workout, between sets — one hand, short glances, sweaty fingers, intermittent attention. Secondary scene: desktop or tablet for planning routines, reviewing history and statistics. Secondary audience: course supervisors evaluating the app for Web Design and Software Testing courses.

## Product Purpose

Log workouts accurately and see progress. Users build a library of exercises, compose reusable routines, run a workout with a rest timer, then review history, personal records, training volume and charts. Success: logging a set takes seconds, and progress numbers are trustworthy.

## Positioning

A focused, honest training log: only actual completed sets count; targets, rest, cancelled workouts and rejected data never inflate results. No coaching, social, or AI.

## Operating Context

Workout execution happens in a live, time-pressured context (rest countdown, marking sets complete). Planning and review happen at rest. Weight is kilograms only. Phone numbers are local (10 digits, starting 09).

## Capabilities and Constraints

Accounts (phone + password), exercise library (shared read-only + personal, soft deletion), routines (ordered exercises, per-set targets, rest duration), workout execution with rest timer, session history (edit/delete), personal records and volume, statistics with date filters and weekly charts. Out of scope: nutrition, coaching, AI, devices, social, subscriptions, admin roles, SMS/email, password recovery, account deletion, external sign-in, restoring deleted exercises.

UI language: English (LTR) only.

## Brand Commitments

Name: "Workout Log & Fitness Tracker". No logo or brand assets exist. The interface is dark only, with a single lime accent (see DESIGN.md).

## Evidence on Hand

Requirements: docs/workout-srs.md (authoritative), docs/project-reference.md. Shared exercise catalog is seeded data. No testimonials, users or metrics exist; never fabricate them.

## Product Principles

1. The live workout screen is the product's core: fastest path to "set done".
2. Numbers must be trustworthy and clearly explained (volume = weight × reps).
3. Every destructive action is confirmed; every invalid field is named.
4. Stay inside the SRS scope; polish over feature creep.

## Accessibility & Inclusion

Large touch targets for in-workout controls; readable at arm's length; keyboard-operable forms; color never the only signal for state.
