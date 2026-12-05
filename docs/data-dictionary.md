# QuizClimb data dictionary

The schema is created by the ordered migrations in `db/migrations`. PostgreSQL uses integer identity keys, foreign keys with restrictive deletes, timestamps, unique constraints, and checks to preserve game data rules. Times use PostgreSQL timestamps and are returned by Sequelize as ISO date-time values. Password hashes are never included in normal user API responses.

## Tables

### `users`

| Column | Type | Rules and meaning |
|---|---|---|
| `user_id` | integer | Primary key, generated |
| `school_id` | varchar(32) | Required, unique login identifier |
| `full_name` | varchar(120) | Required display name |
| `email` | varchar(254) | Required, unique email address |
| `role` | varchar(20) | Required; `PLAYER`, `HOST`, or `ADMIN`; defaults to `PLAYER` |
| `password_hash` | varchar(60) | Nullable for legacy seed rows; bcrypt hash, never plaintext |
| `created_at` | timestamp | Creation time; no automatic update timestamp |

### `question_sets`

| Column | Type | Rules and meaning |
|---|---|---|
| `question_set_id` | integer | Primary key, generated |
| `created_by_user_id` | integer | Required foreign key to `users.user_id` |
| `title` | varchar(100) | Required question-set title |
| `description` | text | Optional explanatory text |
| `is_public` | boolean | Required; defaults to false |
| `cover_url` | varchar(500) | Nullable public path for the uploaded PNG/JPEG cover |
| `created_at` | timestamp | Creation time |
| `updated_at` | timestamp | Last edit time |

### `questions`

| Column | Type | Rules and meaning |
|---|---|---|
| `question_id` | integer | Primary key, generated |
| `question_set_id` | integer | Required foreign key to `question_sets` |
| `prompt` | text | Required question text |
| `position` | smallint | Required order within a set; unique per set |
| `time_limit_seconds` | smallint | Required answer window; defaults to 20 seconds |
| `created_at` | timestamp | Creation time |

### `choices`

| Column | Type | Rules and meaning |
|---|---|---|
| `choice_id` | integer | Primary key, generated |
| `question_id` | integer | Required foreign key to `questions` |
| `choice_text` | text | Required answer option |
| `position` | smallint | Required display order within its question |
| `is_correct` | boolean | Required; defaults to false; kept out of player prompt responses |

### `game_sessions`

| Column | Type | Rules and meaning |
|---|---|---|
| `session_id` | integer | Primary key, generated |
| `question_set_id` | integer | Required foreign key to the played set |
| `host_user_id` | integer | Required foreign key to the host account |
| `join_code` | char(6) | Required unique six-digit public game code |
| `status` | varchar(10) | Required state: `WAITING`, `RUNNING`, or `CLOSED` |
| `current_position` | smallint | Current question order; null before play starts |
| `question_started_at` | timestamp | Server time when current question became active |
| `created_at` | timestamp | Session creation time |
| `started_at` | timestamp | Nullable game start time |
| `ended_at` | timestamp | Nullable close time; required when state is `CLOSED` |

### `players`

| Column | Type | Rules and meaning |
|---|---|---|
| `player_id` | integer | Primary key, generated |
| `session_id` | integer | Required foreign key to `game_sessions` |
| `user_id` | integer | Required foreign key to `users` |
| `nickname` | varchar(24) | Required, unique inside a session |
| `score` | integer | Required, nonnegative, defaults to zero |
| `highest_stage_reached` | integer | Required, nonnegative, defaults to zero |
| `joined_at` | timestamp | Seat creation time |
| `finished_at` | timestamp | Nullable; set when all questions are answered |

The pair (`session_id`, `user_id`) is unique, so one account has one seat per game and rejoining preserves the score.

### `answers`

| Column | Type | Rules and meaning |
|---|---|---|
| `answer_id` | integer | Primary key, generated |
| `player_id` | integer | Required foreign key to a player's seat |
| `question_id` | integer | Required foreign key to the question |
| `choice_id` | integer | Nullable foreign key to a choice belonging to this question; null means timeout |
| `is_correct` | boolean | Required result calculated by the server |
| `response_time_ms` | integer | Required, nonnegative server-measured elapsed time |
| `points_awarded` | integer | Required, nonnegative score added for the answer |
| `answered_at` | timestamp | Server timestamp for submitted or timed-out answer |

Each (`player_id`, `question_id`) pair is unique. The combined choice/question foreign key prevents an answer from selecting an option from a different question.

## Relationship overview

One user can host question sets and games, and can take one player seat in each game. A question set owns ordered questions and can be reused by games. Questions own choices. Players own submitted answers. See [erd.svg](diagrams/erd.svg) for the relationship drawing.
