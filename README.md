# QuizClimb API

Backend API for QuizClimb, a web-based quiz game with 2D action gameplay.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Bryan Aaron G. Mendones (bryanaaronmendones), BSCS 3-2
- Group and game concept: Team4 - QuizClimb

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | quiz_climb | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | (your own random 64-character hex value) | Signs login tokens. Keep the real value only in `.env`; never commit it. |
| JWT_EXPIRES_IN | 1h | How long a login token is valid. |
| CORS_ORIGINS | http://localhost:5173 | Comma-separated browser origins allowed to call the API. |
| DATABASE_URL | (optional PostgreSQL URL) | Alternative to the five `DB_*` connection settings. Prefer your provider's private/internal URL. |
| DB_SSL | false | Set to `true` if your PostgreSQL provider requires TLS. |
| DB_NAME_TEST | quiz_climb_test | Optional; Jest/Supertest test database. Defaults to `<DB_NAME>_test`. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |

## Week 11: Question Sets

Base path: `/api/v1/question-sets`. These endpoints now use the Week 12 login token. Log in at `/auth/login` and send `Authorization: Bearer <token>`; the old `X-Demo-User` header no longer authenticates callers. Demo accounts use the coursework-only password `ClimbDemo2026!`; host `2099-0001`, second host `2099-0007`, and player `2099-0002` are seeded examples.

| Method | Path | Who may call it | Success |
|---|---|---|---|
| GET | `/question-sets?page=1&limit=10&search=term&sort=title&order=asc` | HOST or ADMIN | 200; paginated `{data, meta}` envelope |
| POST | `/question-sets` | HOST or ADMIN | 201 with the new set |
| GET | `/question-sets/:id?include=questions` | HOST or ADMIN | 200 with optional nested questions and choices |
| PATCH | `/question-sets/:id` | HOST or ADMIN | 200 with the changed set; 409 after a game uses it |
| DELETE | `/question-sets/:id` | HOST or ADMIN | 204; 409 after a game uses it |
| GET, POST | `/question-sets/:id/questions` | HOST or ADMIN | List or add ordered questions with 2–6 choices and exactly one correct answer |
| GET, PATCH, DELETE | `/question-sets/:id/questions/:questionId` | HOST or ADMIN | Read, edit, or remove a question; sets used by a game are frozen |
| PUT | `/question-sets/:id/cover` | HOST or ADMIN | Upload PNG/JPEG up to 1 MB |

The API uses the existing QuizClimb schema: `question_set_id`, `created_by_user_id`, `title` (3–100 characters), optional `description` (up to 2,000 characters), and `is_public` (boolean, defaults to false). The creator ID is always taken from the authenticated account; request-supplied IDs and timestamps are ignored. Search and sort inputs are validated, and question positions are assigned by the server. Once a game session is created for a set, its fields, questions, choices, and cover are frozen.

Run `npm run db:seed` to add the Week 11 second-host account without editing the Week 10 seeders. Postman requests for Weeks 11 and 12 are saved in `postman/QuizClimb-Week11-12.postman_collection.json`.

## Week 12: Accounts and authentication

Register a player with `POST /api/v1/auth/register` using `school_id`, `full_name`, `email`, and `password`. Public registration always creates a `PLAYER`; it ignores any submitted role. Log in with `POST /api/v1/auth/login` using `school_id` and `password`; use the returned JWT as `Authorization: Bearer <token>`. `GET /api/v1/auth/me` returns the signed-in account. The password is stored as a bcrypt hash and is never included in API responses.

Only an `ADMIN` can use `GET /api/v1/users` or `PATCH /api/v1/users/:id/role`. An admin cannot change their own role. The fictional seeded accounts all use the demo-only password above; do not reuse it for a real account.

### Results request and response

Send `GET http://localhost:3001/api/v1/results` with the header `X-Hub-Key` set to your local `HUB_API_KEY` value. To filter by the game end time, add an ISO 8601 timestamp, for example `?since=2999-01-01T00:00:00Z`. A missing or incorrect key returns HTTP 401; an invalid timestamp returns HTTP 400.

Each player row returned by the repository contains exactly `session_code`, `started_at`, `ended_at`, `school_id`, `nickname`, `score`, and `completed`. The API groups those rows into finished games and builds a podium from completed players; tied scores share a rank.

## What "completed" means in my game

A player completed a session by answering every question in order. Wrong or late answers award zero points but still count as answered; a player who leaves before answering every question has a null `finished_at`.

## Week 13: Gameplay

Starting a session sets its current question to position 1 and records `question_started_at` on the server. The host advances it with `PATCH /api/v1/sessions/:code` and `current_position`; only the next position is accepted. `GET /api/v1/sessions/:code/question` returns the current prompt and choices without exposing the correct choice. A seated player submits only `question_id` and `choice_id` to `POST /api/v1/sessions/:code/answers`. The server measures elapsed milliseconds, checks correctness, records the answer, updates the score, and marks the player complete after all questions are answered. One answer per player per question is enforced by the database.

Scoring uses a 1,000-point base: `round(1000 × (1 − elapsed_ms / (2 × time_limit_ms)))` for a correct answer received on time; wrong or late answers earn zero. For a 20-second question, an answer at 10 seconds earns 750 points and one at the limit earns 500. `GET /api/v1/sessions/:code/leaderboard?limit=10` returns the leaders, with tied scores sharing rank.

## Tables

- `users` — accounts and roles
- `question_sets` — reusable quiz collections
- `questions` — ordered prompts in a question set
- `choices` — multiple-choice options
- `game_sessions` — hosted matches and join codes
- `players` — each account's seat and saved climb progress
- `answers` — submitted choices, timeouts, and awarded points

## API documentation and portfolio

With the API running, open `http://localhost:3001/api/v1/docs/` for Swagger UI or `http://localhost:3001/api/v1/openapi.json` for the OpenAPI contract. The portfolio documents are in `docs/`: [technical specification](docs/technical-spec.md), [data dictionary](docs/data-dictionary.md), [API reference](docs/api-reference.md), [user guide](docs/user-guide.md), [test report](docs/test-report.md), and [SE2 handoff](docs/se2-handoff.md). The six architecture and design drawings are in `docs/diagrams/`.

Jest and Supertest run with `npm test`. They use a separate database named `<DB_NAME>_test` (or `DB_NAME_TEST` if set) so the development database is not used for test setup. The exported Postman collection is `postman/QuizClimb-Week11-12.postman_collection.json`.

## Deployment

The Render Blueprint is in `render.yaml`. Its `start:render` command runs pending migrations, creates the configured admin account if needed, and starts the API; it does not load development seed data in production. Set private `HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, and `ADMIN_PASSWORD` values in Render. The API enables Helmet security headers, trusts one reverse proxy, and allows only configured browser origins. After deployment, verify `/api/v1/health` and `/api/v1/game-info`, then record the assigned HTTPS API base here using the `Live API:` label.

Live API: https://quiz-climb-api-bryanaaronmendones.onrender.com/api/v1

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |
| npm run docs:check | Parses OpenAPI and verifies the version, summaries, and responses |
| npm run test:coverage | Runs Jest with coverage enabled |
