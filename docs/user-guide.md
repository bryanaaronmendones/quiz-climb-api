# QuizClimb API user guide

The local API base is `http://localhost:3001/api/v1`. Interactive endpoint details are available from `/docs/` while the server is running.

## Players

1. Create an account with `POST /auth/register`, sending `school_id`, `full_name`, `email`, and a password containing a letter and a number.
2. Log in with `POST /auth/login`. Keep the returned token private and send it in `Authorization: Bearer <token>` on protected requests.
3. Join a waiting game with `POST /sessions/{code}/players` and a nickname. Joining again with the same account returns the existing seat and score. A game in progress does not accept new players.
4. Read the current prompt from `GET /sessions/{code}/question`; the response lists choices but does not identify the correct one. Submit `question_id` and `choice_id` to `POST /sessions/{code}/answers`.
5. View rankings at `GET /sessions/{code}/leaderboard`. A player completes a game by answering every question in order. Incorrect or late answers score zero but still count as answered.

## Hosts

Create a question set, then a game with its `question_set_id`. Share the six-digit room code with players. Once everyone is seated, send `PATCH /sessions/{code}` with `{"status":"RUNNING"}`. Move forward one prompt at a time with `{"current_position":2}`, then 3, and so on. Close after the last answer using `{"status":"CLOSED"}`. A running game cannot be moved back to waiting or started again after it closes.

## Admins

An administrator can list accounts and change another account's role. Admin access must be provisioned by the operator; public registration cannot create an admin. The first administrator should be created using the deployment's protected setup process, never through a public request body.

## Library Game Hub

The Hub calls `GET /results` with `X-Hub-Key`. Add an ISO 8601 timestamp as `?since=` to request games that ended after that time. Results contain completed games, player completion, scores, and the podium. The Hub key is a server secret and must not be placed in browser code.

## Errors and troubleshooting

Errors use `{ "error": { "code": "...", "message": "..." } }`; validation failures may include a `details` array. `401 AUTH_REQUIRED` means send a token; `401 INVALID_TOKEN` means log in again; `403 FORBIDDEN` means the account lacks the required role or ownership; `404` means the game or resource was not found; `409` means a duplicate or state conflict; `400 VALIDATION_FAILED` means correct the request fields. Check `/health` for database status and the server console for local connection errors.
