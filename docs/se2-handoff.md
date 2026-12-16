# SE2 handoff: QuizClimb frontend integration

## Connection and authentication

| Item | Value |
|---|---|
| Local base URL | `http://localhost:3001/api/v1` |
| API contract | OpenAPI 3 document at `/openapi.json`; Swagger UI at `/docs/` |
| Browser access | Add the exact frontend origin to `CORS_ORIGINS` in the server environment |
| Login | `POST /auth/login`; send the returned token as `Authorization: Bearer <token>` |
| Expired login | On `401 INVALID_TOKEN`, ask the player to log in again |
| First request | A free deployment may take time to wake; show a loading state while `/health` responds |

## Screens and endpoints

| Frontend screen | API calls |
|---|---|
| Sign up / sign in | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Host dashboard | `GET /question-sets`, `POST /question-sets`, `POST /sessions` |
| Join room | `GET /sessions/{code}`, `POST /sessions/{code}/players` |
| Live quiz | `GET /sessions/{code}/question`, `POST /sessions/{code}/answers` |
| Host controls | `PATCH /sessions/{code}` with status or the next current position |
| Results | `GET /sessions/{code}/leaderboard`; Hub only: `GET /results` with `X-Hub-Key` |

![Frontend request flow](diagrams/sequence.svg)

## Contract notes

The server owns answer timing, correctness, score, and completion. Never send a score from the frontend. Question responses intentionally omit the correct-choice flag. A player's account may hold one seat per game; the same account can rejoin its seat. Nicknames are unique inside a game. Hosts can advance only to the next question. A completed player has answered all questions, including wrong or late answers.

## Known limits and backlog

1. This API is an SE1 backend; a browser client, stage animation, and game controller belong to SE2.
2. The free deployment may sleep between requests and may have limited database storage and uptime.
3. CORS must name the deployed frontend origin exactly; changing frontend domains requires an environment update and service restart.
4. A host should not close the room before all answers are recorded because closing prevents further submissions.
