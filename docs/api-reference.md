# QuizClimb API reference

API base path: `/api/v1`. The live service URL is assigned when the Render deployment is created. JSON errors use `{ "error": { "code": "...", "message": "...", "details": [] } }`. Integer IDs are positive numbers; `{code}` is a six-digit room code. See `/openapi.json` for the machine-readable contract and `/docs/` for Swagger UI.

## Public and Hub endpoints

| Method and path | Access | Success response | Common errors |
|---|---|---|---|
| `GET /health` | Public | 200 with service version and database state | 503 when the database is down |
| `GET /game-info` | Public | 200 with slug, name, team, developer, and player limits | — |
| `GET /results?since={date-time}` | `X-Hub-Key` | 200 with finished games, completed players, and podium | 400 invalid timestamp; 401 wrong key |

## Accounts and administration

| Method and path | Access | Body | Success |
|---|---|---|---|
| `POST /auth/register` | Public | `school_id`, `full_name`, `email`, `password` | 201; new PLAYER account, no password/hash returned |
| `POST /auth/login` | Public | `school_id`, `password` | 200; JWT token and safe user profile |
| `GET /auth/me` | Logged-in user | — | 200; current account profile |
| `GET /users` | ADMIN | — | 200; account list without hashes |
| `PATCH /users/{id}/role` | ADMIN | `role`: `PLAYER`, `HOST`, or `ADMIN` | 200; changed profile |

Protected account requests use `Authorization: Bearer <token>`. Registration ignores a submitted role and always creates a player. Only an administrator can change roles, and the active administrator cannot change their own role.

## Question sets

| Method and path | Access | Body | Success |
|---|---|---|---|
| `GET /question-sets` | HOST or ADMIN | — | 200; owned sets, or all sets for an admin |
| `POST /question-sets` | HOST or ADMIN | `title`, optional `description`, optional `is_public` | 201; created set |
| `GET /question-sets/{id}` | HOST or ADMIN | — | 200; owner or admin only |
| `PATCH /question-sets/{id}` | HOST or ADMIN | One or more editable set fields | 200; updated set |
| `DELETE /question-sets/{id}` | HOST or ADMIN | — | 204; deletion |

Question content is loaded from seeded or existing database rows; this API currently does not expose question editing routes. A set in use by a game cannot be deleted.

## Games and gameplay

| Method and path | Access | Body or query | Success |
|---|---|---|---|
| `POST /sessions` | HOST or ADMIN | `question_set_id` | 201; new WAITING game and six-digit code |
| `GET /sessions/{code}` | Public | — | 200; public session state |
| `PATCH /sessions/{code}` | Owning HOST or ADMIN | `status` or `current_position` | 200; changed state or next prompt |
| `GET /sessions/{code}/players` | Public | — | 200; seated player profiles and scores |
| `POST /sessions/{code}/players` | Logged-in player | `nickname` | 201 new seat, 200 same-player rejoin |
| `GET /sessions/{code}/question` | Public | — | 200; current prompt and choices, with no correctness flags |
| `POST /sessions/{code}/answers` | Seated player | `question_id`, `choice_id` | 201; correctness, response time, points, score, completion |
| `GET /sessions/{code}/leaderboard?limit=10` | Public | Optional limit from 1 to 100 | 200; ranked players and completion |

The host starts with `{"status":"RUNNING"}` and advances one question at a time using `{"current_position":2}`. After the final question, close with `{"status":"CLOSED"}`. The server times answers and calculates points; clients must not submit score or elapsed time. Repeated answers return 409, and a selected choice must belong to the selected question.

## Common response statuses

`400` means invalid JSON, fields, IDs, or query values. `401` means a login token or Hub key is missing or invalid. `403` means the account has no permission or seat. `404` means an identifier was not found. `409` means a duplicate or an operation is not allowed in the current state. `201` means a resource was created; `204` has no response body.
