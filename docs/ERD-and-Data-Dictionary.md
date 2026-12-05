# QuizClimb ERD and Data Dictionary

**Status:** Proposed MVP design, based on the QuizClimb description and the Week 10 course requirements. Confirm the gameplay assumptions with the team before treating this as the final design.

## Design assumptions

- QuizClimb is a hosted, session-based quiz game. A host selects a question set and opens a session; players join with a six-digit code and a nickname.
- Questions are multiple choice. A player can submit one answer per question in a session.
- Correct answers can award points and advance a player's climb. The highest stage reached and each awarded score are stored in PostgreSQL.
- A finished player has a non-null `finished_at`; a finished game session has status `CLOSED` and a non-null `ended_at`.
- Accounts contain only the course-required identity fields: school ID, full name, email, and role. Passwords and tokens are out of scope for this schema draft.
- Game info currently advertises 1 to 30 players. Those limits are provisional starter values and should be confirmed by the team.

## ERD

```mermaid
erDiagram
    users ||--o{ question_sets : creates
    users ||--o{ game_sessions : hosts
    users ||--o{ players : joins
    question_sets ||--o{ questions : contains
    question_sets ||--o{ game_sessions : selected_for
    questions ||--o{ choices : offers
    game_sessions ||--o{ players : seats
    players ||--o{ answers : submits
    questions ||--o{ answers : receives
    choices o|--o{ answers : selected_in

    users {
        int user_id PK
        varchar school_id UK
        varchar full_name
        varchar email UK
        varchar role
        timestamptz created_at
    }
    question_sets {
        int question_set_id PK
        int created_by_user_id FK
        varchar title
        text description
        boolean is_public
        timestamptz created_at
        timestamptz updated_at
    }
    questions {
        int question_id PK
        int question_set_id FK
        text prompt
        smallint position
        smallint time_limit_seconds
        timestamptz created_at
    }
    choices {
        int choice_id PK
        int question_id FK
        text choice_text
        smallint position
        boolean is_correct
    }
    game_sessions {
        int session_id PK
        int question_set_id FK
        int host_user_id FK
        char join_code UK
        varchar status
        timestamptz created_at
        timestamptz started_at
        timestamptz ended_at
    }
    players {
        int player_id PK
        int session_id FK
        int user_id FK
        varchar nickname
        int score
        int highest_stage_reached
        timestamptz joined_at
        timestamptz finished_at
    }
    answers {
        int answer_id PK
        int player_id FK
        int question_id FK
        int choice_id FK
        boolean is_correct
        int response_time_ms
        int points_awarded
        timestamptz answered_at
    }
```

## Migration order

Create parent tables before tables that reference them:

1. `users`
2. `question_sets`
3. `questions`
4. `choices`
5. `game_sessions`
6. `players`
7. `answers`

Each migration's `down` must undo its `up`. Drop dependent tables first when undoing the full schema.

## Data dictionary

All primary keys use PostgreSQL `SERIAL` (integer, auto-increment). All timestamps use `TIMESTAMPTZ`. Unless a row says otherwise, fields are `NOT NULL`.

### `users`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `user_id` | `SERIAL` | Primary key | Account identifier. |
| `school_id` | `VARCHAR(32)` | Unique; not null | School-issued account identifier. |
| `full_name` | `VARCHAR(120)` | Not null | Account holder's name. |
| `email` | `VARCHAR(254)` | Unique; not null | Account email. |
| `role` | `VARCHAR(10)` | Default `PLAYER`; check in `PLAYER`, `HOST`, `ADMIN` | Account role. |
| `created_at` | `TIMESTAMPTZ` | Default `now()` | Account creation time. |

Named constraints: `uq_users_school_id`, `uq_users_email`, `ck_users_role`.

### `question_sets`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `question_set_id` | `SERIAL` | Primary key | Question set identifier. |
| `created_by_user_id` | `INTEGER` | FK to `users.user_id`, `ON DELETE RESTRICT` | Account that created the set. |
| `title` | `VARCHAR(100)` | Not null | Name shown to a host. |
| `description` | `TEXT` | Nullable | Optional description. |
| `is_public` | `BOOLEAN` | Default `false` | Whether hosts may choose this set. |
| `created_at` | `TIMESTAMPTZ` | Default `now()` | Creation time. |
| `updated_at` | `TIMESTAMPTZ` | Default `now()` | Last update time. |

Named constraint: `fk_question_sets_creator`.

### `questions`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `question_id` | `SERIAL` | Primary key | Question identifier. |
| `question_set_id` | `INTEGER` | FK to `question_sets.question_set_id`, `ON DELETE CASCADE` | Set containing the question. |
| `prompt` | `TEXT` | Not null | Question text. |
| `position` | `SMALLINT` | Not null; greater than 0 | Display order within its set. |
| `time_limit_seconds` | `SMALLINT` | Default `20`; greater than 0 | Time allowed for an answer. |
| `created_at` | `TIMESTAMPTZ` | Default `now()` | Creation time. |

Named constraints: `fk_questions_question_set`, `uq_questions_set_position`, `ck_questions_position_positive`, `ck_questions_time_positive`.

### `choices`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `choice_id` | `SERIAL` | Primary key | Choice identifier. |
| `question_id` | `INTEGER` | FK to `questions.question_id`, `ON DELETE CASCADE` | Question offering this choice. |
| `choice_text` | `TEXT` | Not null | Answer text. |
| `position` | `SMALLINT` | Not null; greater than 0 | Display order for this question. |
| `is_correct` | `BOOLEAN` | Default `false` | Whether this is the correct choice. |

Named constraints: `fk_choices_question`, `uq_choices_question_position`, `uq_choices_id_question` (supports the composite answer FK), `ck_choices_position_positive`. Add partial unique index `uq_choices_one_correct` on `question_id` where `is_correct = true` to prevent multiple correct choices. The service must also ensure a question has at least one correct choice before the set is published or used.

### `game_sessions`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `session_id` | `SERIAL` | Primary key | Match identifier. |
| `question_set_id` | `INTEGER` | FK to `question_sets.question_set_id`, `ON DELETE RESTRICT` | Set used for the match. |
| `host_user_id` | `INTEGER` | FK to `users.user_id`, `ON DELETE RESTRICT` | Account hosting the match. |
| `join_code` | `CHAR(6)` | Unique; six numeric characters | Code players use to join. |
| `status` | `VARCHAR(10)` | Default `WAITING`; check in `WAITING`, `RUNNING`, `CLOSED` | Match state. |
| `created_at` | `TIMESTAMPTZ` | Default `now()` | Session creation time. |
| `started_at` | `TIMESTAMPTZ` | Nullable | Match start time. |
| `ended_at` | `TIMESTAMPTZ` | Nullable | Match end time. |

Named constraints: `fk_game_sessions_question_set`, `fk_game_sessions_host`, `uq_game_sessions_join_code`, `ck_game_sessions_status`, `ck_game_sessions_join_code_digits`, `ck_game_sessions_time_order`, `ck_game_sessions_running_started`, `ck_game_sessions_closed_ended`.

### `players`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `player_id` | `SERIAL` | Primary key | A player's seat in one match. |
| `session_id` | `INTEGER` | FK to `game_sessions.session_id`, `ON DELETE RESTRICT` | Match containing the seat. |
| `user_id` | `INTEGER` | FK to `users.user_id`, `ON DELETE RESTRICT` | Account occupying the seat. |
| `nickname` | `VARCHAR(24)` | Not null | Name shown during this match. |
| `score` | `INTEGER` | Default `0`; greater than or equal to 0 | Persisted total points. |
| `highest_stage_reached` | `INTEGER` | Default `0`; greater than or equal to 0 | Persisted climb progress. |
| `joined_at` | `TIMESTAMPTZ` | Default `now()` | Time the player joined. |
| `finished_at` | `TIMESTAMPTZ` | Nullable | Set when the player completes the game; used by the results API. |

Named constraints: `fk_players_session`, `fk_players_user`, `uq_one_seat` on (`session_id`, `user_id`), `uq_player_nickname` on (`session_id`, `nickname`), `ck_players_score_nonnegative`, `ck_players_stage_nonnegative`.

The unique account/session pair lets a returning player rejoin the same seat. The service should return that existing seat instead of creating a duplicate.

### `answers`

| Column | PostgreSQL type | Rules | Meaning |
|---|---|---|---|
| `answer_id` | `SERIAL` | Primary key | Answer record identifier. |
| `player_id` | `INTEGER` | FK to `players.player_id`, `ON DELETE RESTRICT` | Player who answered. |
| `question_id` | `INTEGER` | FK to `questions.question_id`, `ON DELETE RESTRICT` | Question answered. |
| `choice_id` | `INTEGER` | Nullable; composite FK to `choices(choice_id, question_id)` | Selected choice; null records a timeout. |
| `is_correct` | `BOOLEAN` | Not null | Correctness at the time of submission. |
| `response_time_ms` | `INTEGER` | Not null; greater than or equal to 0 | Elapsed answer time in milliseconds. |
| `points_awarded` | `INTEGER` | Default `0`; greater than or equal to 0 | Points awarded for this answer. |
| `answered_at` | `TIMESTAMPTZ` | Default `now()` | Submission or timeout time. |

Named constraints: `fk_answers_player`, `fk_answers_question`, `fk_answers_choice_question`, `uq_one_answer` on (`player_id`, `question_id`), `ck_answers_response_time_nonnegative`, `ck_answers_points_nonnegative`, `ck_answers_timeout_incorrect`.

The `choice_id` and `question_id` composite FK ensures a selected choice belongs to the answered question. The unique player/question pair rejects a second answer. The answer insert and corresponding `players.score` update must happen in one database transaction.

## Delete behavior and game rules

- Deleting a question set removes its questions; deleting a question removes its choices. Those child rows have no separate meaning.
- Sessions, seats, users, and answers use `RESTRICT` where deletion could erase account identity or match results. The current API has no delete-game flow.
- Session status changes should follow `WAITING` → `RUNNING` → `CLOSED`; application logic validates transitions.
- A timeout is stored as an answer with `choice_id = NULL`, `is_correct = false`, and its elapsed time. A player who never reached a question has no answer row for it.
- `players.score` is a cached total of `answers.points_awarded`; update both in one transaction.
- Do not add login credentials to this Week 10 schema. The course guide schedules passwords and tokens for a later stage.

## Questions to confirm before migrations

1. Is the game played in hosted sessions where players join with a six-digit code?
2. Are questions multiple choice, and can a timeout be recorded as an answer without a selected choice?
3. Does `highest_stage_reached` represent the 2D climbing progress you want saved?
4. Are 1 to 30 players the intended game limits?

If any answer differs, update this design before generating migrations so the database matches the game rules.
