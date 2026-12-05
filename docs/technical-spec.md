# QuizClimb API technical specification

Version 1.0.0 · Bryan Aaron G. Mendones (`bryanaaronmendones`) · Team4, BSCS 3-2

## Purpose and scope

QuizClimb is a multiplayer quiz game framed as a 2D climbing challenge. This service is the server-side API: it stores question sets and accounts, creates game rooms, accepts player answers, scores them, and supplies completed-game results to the Library Game Hub. The SE1 scope is the backend and its data contract; a browser or game client is a separate SE2 deliverable.

## Architecture

![QuizClimb API architecture](diagrams/architecture.svg)

The Express application mounts every route under `/api/v1`. Middleware handles CORS, JSON parsing, request identity, validation, not-found responses, and errors. Controllers translate HTTP requests into service calls. Services enforce game and account rules; repositories perform Sequelize queries; PostgreSQL constraints protect relationships and uniqueness even when two requests race.

| Layer | Folder | Responsibility |
|---|---|---|
| Routes | `src/routes` | Match method and path, attach middleware |
| Validators | `src/validators` | Validate and normalize URL, query, and JSON fields |
| Controllers | `src/controllers` | Read validated fields and format HTTP responses |
| Services | `src/services` | Apply ownership, game-state, scoring, and ranking rules |
| Repositories | `src/repositories` | Query and update data through Sequelize |
| Models | `src/models` | Map the seven PostgreSQL tables and relationships |

## Data model

The database has seven tables: `users`, `question_sets`, `questions`, `choices`, `game_sessions`, `players`, and `answers`. See the [data dictionary](data-dictionary.md) and [ER diagram](diagrams/erd.svg). Migrations define primary and foreign keys, unique seats and nicknames, one answer per player and question, nonnegative scores, valid game codes, and state/time checks. `src/errors/constraint-map.js` converts known database conflicts into stable API errors.

## Security and trust boundary

Passwords are hashed with bcrypt and excluded from ordinary user queries. A signed JWT identifies a caller; each request reloads the account and current role from the database. Registration always creates a `PLAYER`. Only a host or admin can create a game, and only its host or an admin can change its state. The server measures answer time, checks the selected choice, calculates score, and records completion. The client cannot submit a score or expose correctness through the question response. CORS uses the comma-separated `CORS_ORIGINS` allowlist. The Hub reads results with the `X-Hub-Key` secret.

## Quality and operations

Migrations and seeders are repeatable; `npm run db:check` reports row counts. `npm test` runs Jest and Supertest against a separate test database. The Postman collection exercises account, question-set, and game flows. GitHub Actions runs the course check against a fresh PostgreSQL database on pushes. Do not run `npm run db:reset` against a database that contains data you need: it rebuilds that database.

## Deployment

`render.yaml` describes a Node web service and PostgreSQL database in Singapore. Set `HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, and `ADMIN_PASSWORD` in the deployment dashboard; the blueprint generates `JWT_SECRET` and maps database fields to the API's `DB_*` settings. The `start:render` command applies migrations, loads seed data, creates the configured admin if needed, and starts the API; health is checked at `/api/v1/health`. Add the assigned HTTPS API address to the project README after the service is deployed and verified.

## Design decisions

| Decision | Reason | Alternative considered |
|---|---|---|
| PostgreSQL constraints back up service checks | Concurrent requests can bypass an application-only check | Application-only uniqueness checks |
| JWT carries identity, but role is reloaded | Role changes take effect without waiting for token expiry | Trust role claims for the full token lifetime |
| Server clock determines answer time | Prevents clients from claiming faster response times | Accept client-supplied elapsed time |
| One answer per player/question | Makes retries predictable and completion count reliable | Keep multiple attempts and pick one later |
