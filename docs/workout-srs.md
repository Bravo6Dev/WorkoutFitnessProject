# Software Requirements Specification (SRS)

## Workout Log & Fitness Tracker

Prepared by: Hatem Hassan Beshina (231128) — Mahmoud Mohammed Al-Toghar (231195)

Course: Software Testing | Version: 1.1

## 1. Introduction

### 1.1 Purpose

This document specifies the functional and non-functional requirements of the Workout Log & Fitness Tracker system, including its expected behavior, constraints, and business rules. It is intended for the development and testing team and the course supervisor as a reference for system design, test case preparation, and verification of results.

### 1.2 System Scope

The system is a web application that enables users to create personal accounts, use a library of shared and personal exercises, create and execute workout routines, record actual performance with a rest timer, and view session history, personal records, statistics, and charts to track progress. The same product serves both the Web Design and Software Testing courses.

Out of scope: nutrition plans, automated coaching, artificial intelligence, fitness device integration, social features, subscriptions, and administrative permission management.

### 1.3 Definitions and Abbreviations

| Term                 | Definition                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------- |
| SRS                  | Software Requirements Specification.                                                     |
| Exercise Library     | Predefined system exercises and user-specific exercises.                                 |
| Routine              | A reusable workout template specifying exercises, their target sets, and rest durations. |
| Rest Timer           | A countdown that starts after completing a workout set.                                  |
| Workout Session      | A record of the user's exercises on a specific date.                                     |
| Set                  | A number of repetitions of one exercise at a specified weight.                           |
| Rep                  | One repetition of an exercise movement.                                                  |
| Training Volume      | The sum of the products of weight and repetitions.                                       |
| Personal Record (PR) | The best recorded value for an exercise performance metric.                              |
| Soft Deletion        | Hiding an exercise from the library while preserving its historical relationships.       |
| REST API             | An interface for exchanging requests and results between the frontend and backend.       |

### 1.4 References

- IEEE Std 830-1998, IEEE Recommended Practice for Software Requirements Specifications, IEEE, 1998.
- Workout Log & Fitness Tracker project proposal for the Web Design and Software Testing courses.

### 1.5 Document Organization

Section 2 describes the product, its users, constraints, and dependencies. Section 3 specifies interface, functional, quality, and data requirements, as well as design constraints.

## 2. Overall Description

### 2.1 Product Perspective

A standalone web application used by people who exercise through a web browser. The frontend exchanges data with the backend, which validates inputs and record ownership, stores data in the database, and retrieves it for displaying results.

| Interface           | Purpose                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| User Interface      | Manage accounts, the exercise library, routines, and sessions, and display history and statistics. |
| REST API            | Exchange account, exercise, routine, session, and result data.                                     |
| PostgreSQL Database | Store accounts, exercises, routines, sessions, sets, and their relationships.                      |

### 2.2 Product Functions

Account creation, login, logout, and updating the name and password; exercise library management and search; creating and executing routines with a rest timer; recording, editing, and deleting sessions; viewing history; calculating personal records and training volume; and displaying general statistics and exercise progress.

### 2.3 User Characteristics

| User Category        | Technical Level                           | Tasks                                                                               |
| -------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------- |
| Person who exercises | Basic; no programming knowledge required. | Manage their account, exercises, routines, and sessions, and view personal results. |

### 2.4 Constraints

Registration is limited to local phone numbers that start with 09 and consist of ten digits. The system relies on manually entered workout data and uses kilograms for weight. Shared system exercises are read-only. There are no administrative roles, and the system does not require messaging or email services.

### 2.5 Assumptions and Dependencies

| ID   | Assumption or Dependency                                                                        |
| ---- | ----------------------------------------------------------------------------------------------- |
| A-01 | A device with a supported browser and a connection to the application server is available.      |
| A-02 | The database and application runtime environment are available for storing and retrieving data. |
| A-03 | Users enter their actual workout data themselves.                                               |
| A-04 | The predefined muscle group list and system exercise library are available.                     |

## 3. Specific Requirements

Requirements within each group are ordered by priority, starting with essential requirements. Each ID uniquely identifies a requirement for reference during development and testing.

### 3.1 External Interface Requirements

#### 3.1.1 User Interface

| ID    | Short Name      | Description                                                                                                        |
| ----- | --------------- | ------------------------------------------------------------------------------------------------------------------ |
| UI-01 | Authentication  | The interface displays registration and login forms and provides access to account functions after authentication. |
| UI-02 | Navigation      | The interface provides access to the library, routines, sessions, history, statistics, and account.                |
| UI-03 | Data Entry      | Exercise, routine, session, and set forms display required and optional fields.                                    |
| UI-04 | Results Display | The interface displays statistical metrics, charts, and available date ranges.                                     |
| UI-05 | Confirmation    | The interface requests confirmation before deleting an exercise or session.                                        |
| UI-06 | Feedback        | The interface displays understandable success or error messages and identifies invalid fields.                     |

#### 3.1.2 Software and Communication Interface

| ID     | Short Name         | Description                                                                                   |
| ------ | ------------------ | --------------------------------------------------------------------------------------------- |
| API-01 | Data Exchange      | The frontend and backend exchange request and response data through a REST API.               |
| API-02 | Request Protection | The backend rejects protected requests without valid authentication or ownership.             |
| API-03 | Operation Results  | The backend returns a clear success or failure result without exposing sensitive information. |

#### 3.1.3 Database Interface

| ID    | Short Name            | Description                                                                                                                            |
| ----- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| DB-01 | Storage and Retrieval | The system stores account, exercise, routine, session, and set data in PostgreSQL and retrieves it on request.                         |
| DB-02 | Connection Failure    | When the database cannot be reached, the system indicates that the operation could not be completed without falsely reporting success. |

The system does not require interfaces to fitness devices or special equipment; a device that supports a web browser is sufficient.

### 3.2 Functional Requirements

#### 3.2.1 Accounts and Authentication

| ID      | Short Name              | Description                                                                                                                                        |
| ------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH-01 | Account Creation        | The system allows account creation using a name, phone number, password, and password confirmation, all of which are required.                     |
| AUTH-02 | Phone Number            | The phone number must contain exactly ten digits and start with 09. International formats, letters, and any other length are rejected.             |
| AUTH-03 | Phone Number Uniqueness | The system rejects account creation using an already registered phone number.                                                                      |
| AUTH-04 | Name Validation         | The name must contain between 2 and 100 characters after trimming leading and trailing whitespace.                                                 |
| AUTH-05 | Password Validation     | The password must contain between 8 and 64 characters and match its confirmation during registration.                                              |
| AUTH-06 | Login                   | The system allows login with the correct phone number and password and rejects invalid credentials.                                                |
| AUTH-07 | Access Protection       | Access to account, library, routine, session, and statistics functions is not permitted without authentication.                                    |
| AUTH-08 | Data Ownership          | Users cannot view, modify, or delete another user's private data. Shared system exercises are read-only.                                           |
| AUTH-09 | Logout                  | The system allows users to log out and invalidates the current authentication session.                                                             |
| AUTH-10 | Update Name             | Users can update their names according to the established validation limits.                                                                       |
| AUTH-11 | Change Password         | Changing the password requires the correct current password and a new password that meets the length limits and differs from the current password. |
| AUTH-12 | Reject Old Password     | After changing the password, the system rejects login attempts using the old password.                                                             |

The system does not support changing phone numbers, password recovery, phone verification, account deletion, or login through external services.

#### 3.2.2 Exercise Library Management

| ID    | Short Name                 | Description                                                                                                                                               |
| ----- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EX-01 | Mixed Library              | The system displays predefined exercises to all users and personal exercises only to their owners.                                                        |
| EX-02 | System Exercise Protection | Users cannot modify or delete system exercises but can use them in routines and workouts.                                                                 |
| EX-03 | Add Exercise               | Users can add an exercise with a required name and muscle group and an optional description.                                                              |
| EX-04 | Name Validation            | The exercise name must contain between 2 and 100 characters after trimming leading and trailing whitespace. Empty names are rejected.                     |
| EX-05 | Name Uniqueness            | Duplicate active exercise names within the user's library are rejected, regardless of English letter case. Another user may use the same name.            |
| EX-06 | Muscle Group               | The muscle group must be selected from the predefined system list.                                                                                        |
| EX-07 | Description                | An optional description of up to 500 characters is allowed.                                                                                               |
| EX-08 | Edit Exercise              | Users can modify their personal exercises according to the same rules used when adding exercises.                                                         |
| EX-09 | Routine Association        | Deletion of a personal exercise is rejected while it is associated with a routine. It must first be removed from all associated routines.                 |
| EX-10 | Hard Deletion              | After confirmation, the system permanently deletes an exercise that is not associated with any session.                                                   |
| EX-11 | Soft Deletion              | After confirmation, the system hides an exercise associated with previous sessions from the library without deleting those sessions or their sets.        |
| EX-12 | Prevent New Use            | A deleted exercise cannot be selected when adding an exercise to a new or previous session.                                                               |
| EX-13 | Historical Data            | A deleted exercise remains visible in its associated sessions. Its sets can be modified, or the exercise can be removed, subject to session-saving rules. |
| EX-14 | Name Reuse                 | Users can create a new exercise with the name of a deleted exercise. The new exercise is treated as an independent record without merging results.        |
| EX-15 | Search                     | Users can search the predefined and personal exercises available to them.                                                                                 |

The system does not support restoring deleted exercises.

#### 3.2.3 Workout Routine Management

| ID     | Short Name               | Description                                                                                                                                            |
| ------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RTN-01 | Create Routine           | The system allows users to create a personal routine with a required name, an optional description, and exercises selected from the available library. |
| RTN-02 | Routine Ownership        | Users cannot view, modify, or delete another user's routine.                                                                                           |
| RTN-03 | Exercise Selection       | System exercises and active personal exercises can be used. Deleted exercises and exercises belonging to another user cannot be used.                  |
| RTN-04 | Exercise Count           | A routine must contain at least 1 and at most 50 exercises, without duplicating the same exercise.                                                     |
| RTN-05 | Target Sets              | Users specify between 1 and 50 target sets for each exercise, with independent weight and repetition values for each set.                              |
| RTN-06 | Target Limits            | Target weights and repetitions are subject to the weight and repetition limits specified in the workout execution requirements.                        |
| RTN-07 | Rest Duration            | Users specify a rest duration for each exercise within a routine according to the rest timer requirements.                                             |
| RTN-08 | Ordering                 | The system allows users to reorder exercises within a routine and reorder their sets.                                                                  |
| RTN-09 | View Routines            | The system displays the user's routines and details of their exercises, sets, target weights, target repetitions, and rest durations.                  |
| RTN-10 | Edit Routine             | Users can modify routine data, exercises, and sets according to the creation rules without changing previous sessions.                                 |
| RTN-11 | Delete Routine           | Users can delete a routine without deleting exercises from the library or affecting previous sessions.                                                 |
| RTN-12 | Performance Independence | Creating or modifying a routine does not count as a workout achievement, and its target values are excluded from statistics.                           |

#### 3.2.4 Workout Execution and Performance Recording

| ID     | Short Name            | Description                                                                                                                                                                               |
| ------ | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SES-01 | Start Routine         | Users can start a workout directly from an existing routine without manually creating a session. The system prepares exercises, sets, target values, and rest durations from the routine. |
| SES-02 | Start from Scratch    | Users can record a workout without a routine by selecting available exercises and recording actual sets.                                                                                  |
| SES-03 | Record Performance    | Users can modify the actual weight and repetitions of each set and mark it as completed after performing it.                                                                              |
| SES-04 | Template Independence | Changing exercises, sets, or values during a workout does not modify the original routine.                                                                                                |
| SES-05 | Exercise Selection    | Users can add only system exercises and active personal exercises and can remove exercises from the workout.                                                                              |
| SES-06 | Exercise Count        | A workout accepts between 1 and 50 exercises without duplicating the same exercise.                                                                                                       |
| SES-07 | Set Count             | Users can add and remove sets within a limit of 50 sets per exercise. Each saved exercise must contain at least one completed set.                                                        |
| SES-08 | Weight Limits         | Weight must be between 0 and 1000 kg inclusive, with at most two decimal places. Empty and non-numeric values are rejected.                                                               |
| SES-09 | Repetition Limits     | Repetitions must be an integer between 1 and 100 inclusive. Empty, fractional, and non-numeric values are rejected.                                                                       |
| SES-10 | Finish Workout        | A workout cannot be finished without completing at least one set. Upon completion, the system automatically saves a session containing only completed sets and their exercises.           |
| SES-11 | Cancel Workout        | Users can cancel a workout without saving a session or recording any results.                                                                                                             |
| SES-12 | Session Name          | When starting from a routine, its name is used without requiring the user to enter it again. When entered or modified, the session name must contain between 2 and 100 characters.        |
| SES-13 | Session Date          | The current date is selected by default. Any past date is accepted without a time limit. Empty and future dates are rejected.                                                             |
| SES-14 | Multiple Sessions     | More than one session can be recorded on the same date.                                                                                                                                   |
| SES-15 | Notes                 | Optional notes of up to 1000 characters are allowed.                                                                                                                                      |
| SES-16 | Ordering              | The order of exercises and sets is preserved according to their order during the workout.                                                                                                 |
| SES-17 | Reject Invalid Inputs | The system trims leading and trailing whitespace from text before validation and rejects saving if any input in the data to be saved is invalid, without losing valid inputs.             |

#### 3.2.5 Rest Timer

| ID     | Short Name         | Description                                                                                                            |
| ------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| TMR-01 | Set Duration       | The rest duration for each exercise is specified in seconds, from 0 to 600 seconds, with a default of 120 seconds.     |
| TMR-02 | Start Timer        | The countdown starts automatically when a set is marked as completed if the rest duration is greater than zero.        |
| TMR-03 | Disable Timer      | When the duration is set to zero, the timer does not start automatically.                                              |
| TMR-04 | Display Time       | The system displays the remaining time during rest.                                                                    |
| TMR-05 | Rest Completion    | The system displays an in-app notification when the countdown ends.                                                    |
| TMR-06 | Skip and Stop Rest | Users can skip rest or stop the timer.                                                                                 |
| TMR-07 | Modify Duration    | Users can modify the rest duration during a workout within the specified limits without changing the original routine. |
| TMR-08 | Exclude Rest       | Rest duration is excluded from performance and personal record calculations.                                           |

#### 3.2.6 Session History and Management

| ID     | Short Name      | Description                                                                                                                                                                    |
| ------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| HIS-01 | View History    | The system displays the user's saved sessions from newest to oldest by session date.                                                                                           |
| HIS-02 | Session Details | The system displays the name, date, notes, exercises, sets, recorded weights, and repetitions.                                                                                 |
| HIS-03 | Edit Session    | Users can modify the name, date, and notes, add or remove exercises, and modify sets without a time restriction.                                                               |
| HIS-04 | Editing Rules   | Changes are subject to the same saved-session data limits. A deleted exercise already associated with the session may be retained, its sets modified, or the exercise removed. |
| HIS-05 | Edit Failure    | If validation or saving fails, previously saved data remains unchanged.                                                                                                        |
| HIS-06 | Delete Session  | Users can permanently delete a session after confirmation, including its associations and sets, without deleting exercises from the library.                                   |
| HIS-07 | Empty History   | When no sessions exist, the system displays a message indicating this.                                                                                                         |

#### 3.2.7 Personal Records and Training Volume

| ID    | Short Name          | Description                                                                                                                                                                                    |
| ----- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR-01 | Highest Weight      | The system calculates the highest weight recorded in a single set for each exercise.                                                                                                           |
| PR-02 | Highest Repetitions | The system calculates the highest number of repetitions recorded in a single set for each exercise.                                                                                            |
| PR-03 | Highest Set Volume  | The system calculates the highest product of weight and repetitions for a single set of each exercise.                                                                                         |
| PR-04 | Calculation Scope   | Personal records are calculated exclusively from actual saved sets across the entire history, independently for each exercise and user, without restriction to the selected statistics period. |
| PR-05 | Tied Results        | When results are tied, the system displays the date of the earliest session that achieved the personal record.                                                                                 |
| PR-06 | No Results          | When no sets are recorded for an exercise, the system indicates that no results exist instead of displaying zeros.                                                                             |
| PR-07 | Set Volume          | The system automatically calculates the product of weight and repetitions.                                                                                                                     |
| PR-08 | Total Volume        | Exercise volume is the sum of its set volumes, session volume is the sum of its exercise volumes, and period volume is the sum of its session volumes.                                         |
| PR-09 | Zero Weight         | A set with zero weight contributes zero volume, while its set and repetitions are included in statistics.                                                                                      |
| PR-10 | Display Precision   | Volume values are displayed in kilograms with at most two decimal places when needed.                                                                                                          |
| PR-11 | Update Results      | Personal records and volume are recalculated after adding, modifying, or deleting a session, including historical records of deleted exercises.                                                |

#### 3.2.8 Statistics and Progress Tracking

| ID      | Short Name               | Description                                                                                                                                                    |
| ------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| STAT-01 | General Metrics          | The system displays the user's total sessions, sets, repetitions, and training volume during the selected period.                                              |
| STAT-02 | Select Period            | The system supports the last 7, 30, or 90 days, a custom period, or the entire history. The last 30 days are selected by default.                              |
| STAT-03 | Period Boundaries        | Calculations include both start and end dates and use the session date rather than the date of entry.                                                          |
| STAT-04 | Session Chart            | The system displays the weekly number of sessions during the selected period.                                                                                  |
| STAT-05 | Volume Chart             | The system displays weekly training volume during the selected period.                                                                                         |
| STAT-06 | Exercise Progress        | The system displays the progression of the highest weight and exercise volume across sessions by date during the selected period.                              |
| STAT-07 | Display Personal Records | The system displays the three exercise metrics from its entire history regardless of the selected period.                                                      |
| STAT-08 | Empty Period             | When no sessions exist in the selected period, general metrics display zeros and charts remain empty.                                                          |
| STAT-09 | Statistics Consistency   | Results are updated after adding, modifying, or deleting sessions and include historical records of deleted exercises without merging them with new exercises. |
| STAT-10 | Statistics Privacy       | The system displays only the current user's results.                                                                                                           |

### 3.3 Non-Functional Requirements

| ID     | Short Name            | Description                                                                               |
| ------ | --------------------- | ----------------------------------------------------------------------------------------- |
| NFR-01 | Data Privacy          | Access to another user's data is prevented.                                               |
| NFR-02 | Password Protection   | Passwords are stored as hashes, not plaintext.                                            |
| NFR-03 | Data Integrity        | No partial data saving occurs when an operation fails.                                    |
| NFR-04 | Response Time         | 95% of requests are completed within two seconds under normal operating conditions.       |
| NFR-05 | Data Persistence      | Saved data remains available after the system restarts.                                   |
| NFR-06 | Error Handling        | Clear messages are displayed without exposing technical details or sensitive information. |
| NFR-07 | Browser Compatibility | Chrome, Edge, and Firefox are supported.                                                  |
| NFR-08 | Responsive Interfaces | Desktop, tablet, and mobile phone screens are supported.                                  |
| NFR-09 | Usability             | Required fields, input errors, and operation results are clearly indicated.               |
| NFR-10 | Maintainability       | User interfaces are separated from business logic and data access.                        |
| NFR-11 | Testability           | Business rules can be tested independently of the user interface.                         |

### 3.4 Logical Data Requirements

| Entity           | Essential Data and Relationships                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| User             | Unique identifier, name, unique phone number, and hashed password; associated with their own exercises and sessions.                                  |
| Muscle Group     | A value from a predefined list; may be associated with multiple exercises.                                                                            |
| Exercise         | Identifier, exercise type (predefined or personal), owner for personal exercises, name, muscle group, optional description, and soft-deletion status. |
| Routine          | Identifier, owner, name, and optional description; associated with ordered exercises.                                                                 |
| Routine Exercise | Association with a routine and an available exercise, order, and rest duration; contains target sets.                                                 |
| Routine Set      | Association with a routine exercise, order, target weight, and target repetitions.                                                                    |
| Workout Session  | Identifier, owner, name, date, and optional notes; associated with one or more exercises.                                                             |
| Session Exercise | Association between a session and a predefined or user-owned personal exercise, and order; contains one or more sets.                                 |
| Workout Set      | Association with a session exercise, order, weight, and number of repetitions.                                                                        |

| ID      | Short Name              | Description                                                                                                                                                  |
| ------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| DATA-01 | Relationship Integrity  | Personal records must be associated with their correct owners and relationships, while routines and sessions may be associated with shared system exercises. |
| DATA-02 | Record Uniqueness       | Phone numbers must be unique, and active exercise names must be unique within their owner's library regardless of letter case.                               |
| DATA-03 | Historical Preservation | Hiding an exercise associated with sessions, or modifying or deleting a routine, must not result in the loss of historical session data.                     |
| DATA-04 | Result Consistency      | Calculations are based on actually saved sets. Target values, incomplete sets, canceled workouts, and rejected data are excluded from results.               |

### 3.5 Design Constraints

| Component           | Technology                  |
| ------------------- | --------------------------- |
| Frontend            | React, TypeScript, and MUI. |
| Backend             | Native PHP.                 |
| Database            | PostgreSQL.                 |
| Communication       | REST API.                   |
| Runtime Environment | Docker and Docker Compose.  |
| API Documentation   | Apidog.                     |
